import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { onCall } from 'firebase-functions/v2/https';
import { assertAdmin } from '../utils/auth';

const db = getFirestore();

export const adminSetRole = onCall(async (request) => {
  const auth = assertAdmin(request);
  const { uid, role } = request.data as { uid: string; role: 'admin' | 'standard' };

  await getAuth().setCustomUserClaims(uid, { role });
  await db.collection('users').doc(uid).set({ role, updatedAt: Timestamp.now() }, { merge: true });
  await db.collection('audit').add({ timestamp: Timestamp.now(), uid: auth.uid, action: 'SET_ROLE', entity: 'users', entityId: uid, details: { role } });

  return { ok: true };
});

export const adminListUsers = onCall(async (request) => {
  assertAdmin(request);
  const users = await getAuth().listUsers(1000);
  return users.users.map((user) => ({ uid: user.uid, email: user.email, role: (user.customClaims?.role as string) ?? 'standard' }));
});

export const adminGetAudit = onCall(async (request) => {
  assertAdmin(request);
  const snap = await db.collection('audit').orderBy('timestamp', 'desc').limit(200).get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data(), timestamp: doc.data().timestamp.toDate().toISOString() }));
});
