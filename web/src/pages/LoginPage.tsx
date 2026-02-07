import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await login(String(form.get('email')), String(form.get('password')));
      navigate('/dashboard');
    } catch {
      setError('Falha no login. Verifique usuário e senha.');
    }
  }

  return (
    <Box display="flex" justifyContent="center" mt={8}>
      <Paper sx={{ p: 4, width: 420 }}>
        <Typography variant="h5" mb={2}>Entrar</Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <Box component="form" onSubmit={onSubmit} mt={2} display="grid" gap={2}>
          <TextField name="email" label="E-mail" type="email" required />
          <TextField name="password" label="Senha" type="password" required />
          <Button type="submit" variant="contained">Acessar</Button>
        </Box>
      </Paper>
    </Box>
  );
}
