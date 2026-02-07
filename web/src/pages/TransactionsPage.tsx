import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { FormEvent, useEffect, useState } from 'react';
import { deleteTransaction, listTransactions, upsertTransaction } from '../firebase/api';
import { Transaction } from '../types/models';

export function TransactionsPage() {
  const [rows, setRows] = useState<Transaction[]>([]);
  const [open, setOpen] = useState(false);

  const load = () => listTransactions({ limit: 25 }).then((r) => setRows(r.items));

  useEffect(() => { load(); }, []);

  const columns: GridColDef[] = [
    { field: 'date', headerName: 'Data', flex: 1 },
    { field: 'description', headerName: 'Descrição', flex: 2 },
    { field: 'flow', headerName: 'Fluxo', flex: 1 },
    { field: 'amountCents', headerName: 'Valor (centavos)', flex: 1 }
  ];

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await upsertTransaction({
      date: String(f.get('date')),
      type: String(f.get('type')) as Transaction['type'],
      flow: String(f.get('flow')) as Transaction['flow'],
      amountCents: Number(f.get('amountCents')),
      categoryId: String(f.get('categoryId')),
      description: String(f.get('description'))
    });
    setOpen(false);
    load();
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" mb={2}><Typography variant="h4">Lançamentos</Typography><Button variant="contained" onClick={() => setOpen(true)}>Novo</Button></Stack>
      <div style={{ height: 460 }}><DataGrid rows={rows} columns={columns} /></div>
      <Stack mt={2} direction="row" gap={2}>{rows.slice(0, 3).map((r) => <Button key={r.id} color="error" onClick={() => deleteTransaction(r.id).then(load)}>Excluir {r.description}</Button>)}</Stack>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <Box component="form" onSubmit={onSubmit}>
          <DialogTitle>Novo lançamento</DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 2, pt: 1, minWidth: 380 }}>
            <TextField name="date" type="date" required />
            <TextField name="description" label="Descrição" required />
            <TextField name="amountCents" label="Valor (centavos)" type="number" required />
            <TextField name="categoryId" label="ID da categoria" required />
            <TextField name="type" select label="Tipo" defaultValue="EXPENSE"><MenuItem value="EXPENSE">Saída</MenuItem><MenuItem value="INCOME">Entrada</MenuItem></TextField>
            <TextField name="flow" select label="Fluxo" defaultValue="PAGAMENTO"><MenuItem value="PAGAMENTO">Pagamento</MenuItem><MenuItem value="RECEBIMENTO">Recebimento</MenuItem></TextField>
          </DialogContent>
          <DialogActions><Button onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit">Salvar</Button></DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
