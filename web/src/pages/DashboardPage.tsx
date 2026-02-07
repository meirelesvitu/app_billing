import { Box, Card, CardContent, Grid, MenuItem, TextField, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { dashboardSummary } from '../firebase/api';
import { DashboardSummary } from '../types/models';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function DashboardPage() {
  const [period, setPeriod] = useState('3m');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    dashboardSummary({ period }).then(setSummary);
  }, [period]);

  const cards = useMemo(() => {
    if (!summary) return [];
    return [
      ['Entradas', summary.totalIncomeCents],
      ['Saídas', summary.totalExpenseCents],
      ['Saldo', summary.balanceCents],
      ['Recebimentos', summary.receivedCents],
      ['Pagamentos', summary.paidCents]
    ];
  }, [summary]);

  return (
    <Box display="grid" gap={3}>
      <Typography variant="h4">Dashboard</Typography>
      <TextField select label="Período" value={period} onChange={(e) => setPeriod(e.target.value)} sx={{ width: 280 }}>
        <MenuItem value="currentMonth">Mês atual</MenuItem>
        <MenuItem value="3m">Últimos 3 meses</MenuItem>
        <MenuItem value="6m">Últimos 6 meses</MenuItem>
        <MenuItem value="12m">Últimos 12 meses</MenuItem>
      </TextField>
      <Grid container spacing={2}>
        {cards.map(([label, value]) => (
          <Grid item xs={12} md={4} key={label}>
            <Card><CardContent><Typography>{label}</Typography><Typography variant="h6">{BRL.format(Number(value) / 100)}</Typography></CardContent></Card>
          </Grid>
        ))}
      </Grid>
      {summary && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={8} height={320}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary.monthlySeries}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="incomeCents" name="Entradas" /><Line type="monotone" dataKey="expenseCents" name="Saídas" /></LineChart>
            </ResponsiveContainer>
          </Grid>
          <Grid item xs={12} md={4} height={320}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={summary.byCategory} dataKey="amountCents" nameKey="name" fill="#8884d8" /><Tooltip /></PieChart>
            </ResponsiveContainer>
          </Grid>
          <Grid item xs={12} height={320}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: 'Fluxo', pagamentos: summary.paidCents, recebimentos: summary.receivedCents }]}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="pagamentos" fill="#e57373" /><Bar dataKey="recebimentos" fill="#81c784" />
              </BarChart>
            </ResponsiveContainer>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
