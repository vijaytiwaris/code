import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'lc-theme';

export const getStoredTheme = (): Theme => (localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light');

export const applyTheme = (theme: Theme): void => {
  if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  else document.documentElement.removeAttribute('data-theme');
};

/** Light is the default; the user's choice is remembered across visits. */
export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === 'light' ? 'dark' : 'light';
      localStorage.setItem(KEY, next);
      return next;
    });
  }, []);

  return { theme, toggle };
};
