import { CallableRequest, HttpsError } from 'firebase-functions/v2/https';

export function assertAuth(request: CallableRequest<unknown>) {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', 'Usuário não autenticado.');
  return request.auth;
}

export function assertAdmin(request: CallableRequest<unknown>) {
  const auth = assertAuth(request);
  const role = auth.token.role;
  if (role !== 'admin') throw new HttpsError('permission-denied', 'Acesso apenas para admin.');
  return auth;
}

export function isAdmin(request: CallableRequest<unknown>) {
  return request.auth?.token?.role === 'admin';
}
