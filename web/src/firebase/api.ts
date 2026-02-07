import { httpsCallable } from 'firebase/functions';
import { functions } from './config';
import { Category, DashboardSummary, Transaction } from '../types/models';

const call = <TReq, TRes>(name: string, payload?: TReq) => httpsCallable<TReq, TRes>(functions, name)(payload as TReq);

export async function listTransactions(filters: Record<string, unknown>) {
  const { data } = await call<Record<string, unknown>, { items: Transaction[]; nextPageToken?: string }>('transactionsList', filters);
  return data;
}

export async function upsertTransaction(payload: Partial<Transaction>) {
  const { data } = await call<Partial<Transaction>, { id: string }>('transactionsUpsert', payload);
  return data;
}

export async function deleteTransaction(id: string) {
  await call<{ id: string }, { ok: boolean }>('transactionsDelete', { id });
}

export async function listCategories() {
  const { data } = await call<void, Category[]>('categoriesList');
  return data;
}

export async function upsertCategory(payload: Partial<Category>) {
  const { data } = await call<Partial<Category>, { id: string }>('categoriesUpsert', payload);
  return data;
}

export async function dashboardSummary(filters: Record<string, unknown>) {
  const { data } = await call<Record<string, unknown>, DashboardSummary>('dashboardSummary', filters);
  return data;
}

export async function listUsers() {
  const { data } = await call<void, unknown[]>('adminListUsers');
  return data;
}

export async function setUserRole(uid: string, role: 'admin' | 'standard') {
  await call<{ uid: string; role: 'admin' | 'standard' }, { ok: boolean }>('adminSetRole', { uid, role });
}

export async function getAudit() {
  const { data } = await call<void, unknown[]>('adminGetAudit');
  return data;
}
