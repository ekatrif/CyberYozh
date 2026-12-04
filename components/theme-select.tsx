'use client';

import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { useColorScheme } from '@mui/material/styles';
import { getMessages, type Locale } from '@/lib/i18n';

type ColorMode = 'system' | 'light' | 'dark';

export function ThemeSelect({ locale }: { locale: Locale }) {
  const { mode, setMode } = useColorScheme();
  const messages = getMessages(locale);

  return (
    <FormControl size="small" sx={{ minWidth: 132 }}>
      <InputLabel id="theme-mode-label">{messages.theme}</InputLabel>
      <Select
        labelId="theme-mode-label"
        id="theme-mode"
        label={messages.theme}
        value={mode ?? 'system'}
        disabled={mode === undefined}
        onChange={(event) => setMode(event.target.value as ColorMode)}
        sx={{ minHeight: 44 }}
      >
        <MenuItem value="system">{messages.themeSystem}</MenuItem>
        <MenuItem value="light">{messages.themeLight}</MenuItem>
        <MenuItem value="dark">{messages.themeDark}</MenuItem>
      </Select>
    </FormControl>
  );
}
