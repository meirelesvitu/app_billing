import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { adminGetAudit, adminListUsers, adminSetRole } from './admin';
import { categoriesList, categoriesUpsert } from './categories';
import { dashboardSummary, transactionsDelete, transactionsList, transactionsUpsert } from './transactions';

initializeApp();

export { transactionsUpsert, transactionsDelete, transactionsList, dashboardSummary };
export { categoriesList, categoriesUpsert };
export { adminSetRole, adminListUsers, adminGetAudit };

export const aggregateMonthly = onDocumentWritten('transactions/{id}', async (event) => {
  const after = event.data?.after?.data();
  if (!after || after.isDeleted) return;
  const date = after.date.toDate() as Date;
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const db = getFirestore();
  const ref = db.collection('aggregates').doc(key);

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const current = snap.data() ?? { incomeCents: 0, expenseCents: 0, paidCents: 0, receivedCents: 0 };
    const amount = after.amountCents ?? 0;
    if (after.type === 'INCOME') current.incomeCents += amount;
    if (after.type === 'EXPENSE') current.expenseCents += amount;
    if (after.flow === 'PAGAMENTO') current.paidCents += amount;
    if (after.flow === 'RECEBIMENTO') current.receivedCents += amount;
    tx.set(ref, { ...current, updatedAt: new Date() }, { merge: true });
  });
});
