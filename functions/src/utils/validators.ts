import { z } from 'zod';

export const transactionSchema = z.object({
  id: z.string().optional(),
  date: z.string(),
  type: z.enum(['INCOME', 'EXPENSE']),
  flow: z.enum(['RECEBIMENTO', 'PAGAMENTO']),
  amountCents: z.number().int().min(0),
  categoryId: z.string(),
  description: z.string().min(1),
  paymentMethod: z.string().optional(),
  status: z.enum(['PENDING', 'PAID', 'RECEIVED']).optional()
});

export const transactionListSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  categoryId: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(25),
  pageToken: z.string().optional()
});

export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  group: z.enum(['Uso e Consumo', 'Mensalidades Fixas', 'Outras']),
  active: z.boolean().default(true)
});
