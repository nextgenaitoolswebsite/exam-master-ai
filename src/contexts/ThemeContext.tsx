import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Theme } from '@/types';

type ThemeContextValue = { theme: Theme; resolvedTheme: 'light' | 'dark'; setTheme: (theme: Theme) => void; toggleTheme: () => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);
export function ThemeProvider({children}: {children: ReactNode}) {
  const [theme,setTheme] = useState<Theme>(()=>{const value=localStorage.getItem('exammaster_theme');return value==='light'||value==='dark'?value:'system';});
  const [systemDark,setSystemDark] = useState(()=>window.matchMedia('(prefers-color-scheme: dark)').matches);
  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
  useEffect(()=>{const query=window.matchMedia('(prefers-color-scheme: dark)');const update=(e:MediaQueryListEvent)=>setSystemDark(e.matches);query.addEventListener('change',update);return ()=>query.removeEventListener('change',update);},[]);
  useEffect(()=>{localStorage.setItem('exammaster_theme',theme);document.documentElement.classList.toggle('dark',resolvedTheme==='dark');document.documentElement.style.colorScheme=resolvedTheme;},[theme,resolvedTheme]);
  return <ThemeContext.Provider value={{theme,resolvedTheme,setTheme,toggleTheme:()=>setTheme(resolvedTheme==='light'?'dark':'light')}}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme requires ThemeProvider');
  return context;
}
