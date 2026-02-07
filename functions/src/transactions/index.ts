import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { onCall } from 'firebase-functions/v2/https';
import { assertAuth, isAdmin } from '../utils/auth';
import { transactionListSchema, transactionSchema } from '../utils/validators';

const db = getFirestore();

export const transactionsUpsert = onCall(async (request) => {
  const auth = assertAuth(request);
  const body = transactionSchema.parse(request.data);
  const ref = body.id ? db.collection('transactions').doc(body.id) : db.collection('transactions').doc();

  const payload = {
    date: Timestamp.fromDate(new Date(body.date)),
    type: body.type,
    flow: body.flow,
    amountCents: body.amountCents,
    categoryId: body.categoryId,
    description: body.description,
    paymentMethod: body.paymentMethod ?? null,
    status: body.status ?? null,
    createdBy: body.id ? undefined : auth.uid,
    createdAt: body.id ? undefined : Timestamp.now(),
    updatedAt: Timestamp.now(),
    isDeleted: false
  };

  await ref.set(payload, { merge: true });
  await db.collection('audit').add({ timestamp: Timestamp.now(), uid: auth.uid, action: body.id ? 'UPDATE' : 'CREATE', entity: 'transactions', entityId: ref.id, details: payload });
  return { id: ref.id };
});

export const transactionsDelete = onCall(async (request) => {
  const auth = assertAuth(request);
  const { id } = request.data as { id: string };
  const ref = db.collection('transactions').doc(id);
  const snap = await ref.get();
  if (!snap.exists) return { ok: true };
  const owner = snap.data()?.createdBy;
  if (!isAdmin(request) && owner !== auth.uid) throw new Error('Sem permissão para excluir.');
  await ref.update({ isDeleted: true, updatedAt: Timestamp.now() });
  await db.collection('audit').add({ timestamp: Timestamp.now(), uid: auth.uid, action: 'DELETE', entity: 'transactions', entityId: id, details: {} });
  return { ok: true };
});

export const transactionsList = onCall(async (request) => {
  const auth = assertAuth(request);
  const body = transactionListSchema.parse(request.data ?? {});

  let query = db.collection('transactions').where('isDeleted', '==', false).orderBy('date', 'desc').limit(body.limit);
  if (!isAdmin(request)) query = query.where('createdBy', '==', auth.uid);
  if (body.categoryId) query = query.where('categoryId', '==', body.categoryId);
  if (body.startDate) query = query.where('date', '>=', Timestamp.fromDate(new Date(body.startDate)));
  if (body.endDate) query = query.where('date', '<=', Timestamp.fromDate(new Date(body.endDate)));

  if (body.pageToken) {
    const cursor = await db.collection('transactions').doc(body.pageToken).get();
    if (cursor.exists) query = query.startAfter(cursor);
  }

  const snapshot = await query.get();
  const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data(), date: doc.data().date.toDate().toISOString() }));
  const nextPageToken = snapshot.docs.length === body.limit ? snapshot.docs[snapshot.docs.length - 1].id : undefined;
  return { items, nextPageToken };
});

export const dashboardSummary = onCall(async (request) => {
  const auth = assertAuth(request);
  const period = (request.data as { period?: string })?.period ?? '3m';
  const months = period === '12m' ? 12 : period === '6m' ? 6 : period === 'currentMonth' ? 1 : 3;
  const start = new Date();
  start.setMonth(start.getMonth() - (months - 1), 1);
  start.setHours(0, 0, 0, 0);

  let query = db.collection('transactions').where('isDeleted', '==', false).where('date', '>=', Timestamp.fromDate(start));
  if (!isAdmin(request)) query = query.where('createdBy', '==', auth.uid);

  const snap = await query.get();
  const docs = snap.docs.map((d) => d.data());
  let totalIncomeCents = 0;
  let totalExpenseCents = 0;
  let paidCents = 0;
  let receivedCents = 0;
  const monthMap = new Map<string, { month: string; incomeCents: number; expenseCents: number }>();
  const categoryMap = new Map<string, number>();

  docs.forEach((t) => {
    const amount = t.amountCents ?? 0;
    if (t.type === 'INCOME') totalIncomeCents += amount;
    if (t.type === 'EXPENSE') totalExpenseCents += amount;
    if (t.flow === 'PAGAMENTO') paidCents += amount;
    if (t.flow === 'RECEBIMENTO') receivedCents += amount;
    const date = t.date.toDate() as Date;
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const current = monthMap.get(month) ?? { month, incomeCents: 0, expenseCents: 0 };
    if (t.type === 'INCOME') current.incomeCents += amount;
    if (t.type === 'EXPENSE') current.expenseCents += amount;
    monthMap.set(month, current);
    categoryMap.set(t.categoryId, (categoryMap.get(t.categoryId) ?? 0) + amount);
  });

  return {
    totalIncomeCents,
    totalExpenseCents,
    receivedCents,
    paidCents,
    balanceCents: totalIncomeCents - totalExpenseCents,
    monthlySeries: [...monthMap.values()].sort((a, b) => a.month.localeCompare(b.month)),
    byCategory: [...categoryMap.entries()].map(([name, amountCents]) => ({ name, amountCents }))
  };
});
