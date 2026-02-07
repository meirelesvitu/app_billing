import { describe, expect, it } from 'vitest';
import { categorySchema, transactionSchema } from '../utils/validators';

describe('validators', () => {
  it('valida transação correta', () => {
    const parsed = transactionSchema.parse({
      date: '2024-01-01',
      type: 'INCOME',
      flow: 'RECEBIMENTO',
      amountCents: 1000,
      categoryId: 'cat-1',
      description: 'Receita teste'
    });

    expect(parsed.amountCents).toBe(1000);
  });

  it('valida categoria correta', () => {
    const parsed = categorySchema.parse({
      name: 'Internet',
      group: 'Mensalidades Fixas',
      active: true
    });

    expect(parsed.group).toBe('Mensalidades Fixas');
  });
});
