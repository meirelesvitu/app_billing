import { Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { getAudit, listUsers, setUserRole } from '../firebase/api';

export function AdminPage() {
  const [users, setUsers] = useState<Array<{ uid: string; email: string; role: string }>>([]);
  const [audit, setAudit] = useState<Array<{ action: string; entity: string; timestamp: string }>>([]);

  useEffect(() => {
    listUsers().then((u) => setUsers(u as Array<{ uid: string; email: string; role: string }>));
    getAudit().then((a) => setAudit(a as Array<{ action: string; entity: string; timestamp: string }>));
  }, []);

  return (
    <Box display="grid" gap={3}>
      <Typography variant="h4">Administração</Typography>
      <Stack gap={1}>
        <Typography variant="h6">Usuários</Typography>
        {users.map((u) => (
          <Stack key={u.uid} direction="row" gap={2} alignItems="center">
            <Typography>{u.email} ({u.role})</Typography>
            <TextField select size="small" defaultValue={u.role} onChange={(e) => setUserRole(u.uid, e.target.value as 'admin' | 'standard')}>
              <MenuItem value="standard">standard</MenuItem>
              <MenuItem value="admin">admin</MenuItem>
            </TextField>
          </Stack>
        ))}
      </Stack>
      <Stack gap={1}>
        <Typography variant="h6">Auditoria</Typography>
        {audit.slice(0, 20).map((a, idx) => <Typography key={idx}>{a.timestamp}: {a.action} em {a.entity}</Typography>)}
        <Button variant="outlined" onClick={() => getAudit().then((a) => setAudit(a as Array<{ action: string; entity: string; timestamp: string }>))}>Atualizar auditoria</Button>
      </Stack>
    </Box>
  );
}
