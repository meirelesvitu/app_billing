import { Box, Button, FormControlLabel, MenuItem, Stack, Switch, TextField, Typography } from '@mui/material';
import { FormEvent, useEffect, useState } from 'react';
import { listCategories, upsertCategory } from '../firebase/api';
import { Category } from '../types/models';

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  const load = () => listCategories().then(setCategories);
  useEffect(() => { load(); }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await upsertCategory({
      name: String(f.get('name')),
      group: String(f.get('group')) as Category['group'],
      active: f.get('active') === 'on'
    });
    e.currentTarget.reset();
    load();
  }

  return (
    <Box display="grid" gap={2}>
      <Typography variant="h4">Categorias</Typography>
      <Box component="form" onSubmit={onSubmit} display="grid" gap={2} maxWidth={420}>
        <TextField name="name" label="Nome" required />
        <TextField name="group" label="Grupo" select defaultValue="Outras">
          <MenuItem value="Uso e Consumo">Uso e Consumo</MenuItem>
          <MenuItem value="Mensalidades Fixas">Mensalidades Fixas</MenuItem>
          <MenuItem value="Outras">Outras</MenuItem>
        </TextField>
        <FormControlLabel control={<Switch name="active" defaultChecked />} label="Ativa" />
        <Button variant="contained" type="submit">Salvar categoria</Button>
      </Box>
      <Stack>
        {categories.map((c) => <Typography key={c.id}>{c.name} - {c.group} - {c.active ? 'Ativa' : 'Inativa'}</Typography>)}
      </Stack>
    </Box>
  );
}
