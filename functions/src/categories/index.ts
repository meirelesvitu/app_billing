import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { onCall } from 'firebase-functions/v2/https';
import { assertAuth } from '../utils/auth';
import { categorySchema } from '../utils/validators';

const db = getFirestore();

export const categoriesList = onCall(async (request) => {
  assertAuth(request);
  const snap = await db.collection('categories').orderBy('name').get();
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
});

export const categoriesUpsert = onCall(async (request) => {
  const auth = assertAuth(request);
  const body = categorySchema.parse(request.data);
  const ref = body.id ? db.collection('categories').doc(body.id) : db.collection('categories').doc();

  await ref.set(
    {
      name: body.name,
      group: body.group,
      active: body.active,
      createdAt: body.id ? undefined : Timestamp.now(),
      updatedAt: Timestamp.now()
    },
    { merge: true }
  );
  await db.collection('audit').add({ timestamp: Timestamp.now(), uid: auth.uid, action: body.id ? 'UPDATE' : 'CREATE', entity: 'categories', entityId: ref.id, details: body });
  return { id: ref.id };
});
