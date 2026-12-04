'use client';

import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { useColorScheme } from '@mui/material/styles';

type ColorMode = 'system' | 'light' | 'dark';

export function ThemeSelect() {
  const { mode, setMode } = useColorScheme();

  return (
    <FormControl size="small" sx={{ minWidth: 132, ml: 'auto' }}>
      <InputLabel id="theme-mode-label">Тема</InputLabel>
      <Select
        labelId="theme-mode-label"
        id="theme-mode"
        label="Тема"
        value={mode ?? 'system'}
        disabled={mode === undefined}
        onChange={(event) => setMode(event.target.value as ColorMode)}
        sx={{ minHeight: 44 }}
      >
        <MenuItem value="system">Системная</MenuItem>
        <MenuItem value="light">Светлая</MenuItem>
        <MenuItem value="dark">Тёмная</MenuItem>
      </Select>
    </FormControl>
  );
}
