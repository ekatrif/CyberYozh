'use client';

import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_SECONDS } from '@/lib/constants';
import { getMessages, parseLocale, type Locale } from '@/lib/i18n';

const languageOptions: { code: Locale; flag: string; name: string }[] = [
  { code: 'ru', flag: '🇷🇺', name: 'Русский' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
];

export function LanguageSwitch({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const selected = languageOptions.find((option) => option.code === locale) ?? languageOptions[0];

  function changeLanguage(nextLocale: Locale) {
    if (nextLocale === locale) return;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
    location.reload();
  }

  return (
    <FormControl size="small" sx={{ minWidth: 100 }}>
      <Select
        value={locale}
        onChange={(event) => {
          const nextLocale = parseLocale(event.target.value);
          if (nextLocale) changeLanguage(nextLocale);
        }}
        aria-label={`${messages.language}: ${selected.name}`}
        renderValue={(value) => {
          const option = languageOptions.find((item) => item.code === value) ?? selected;
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <span aria-hidden="true">{option.flag}</span>
              <span>{option.code.toUpperCase()}</span>
            </Box>
          );
        }}
        sx={{ '& .MuiSelect-select': { py: 1.25 } }}
      >
        {languageOptions.map((option) => (
          <MenuItem key={option.code} value={option.code}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <span aria-hidden="true">{option.flag}</span>
              <span>{option.name}</span>
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
