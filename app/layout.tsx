'use client';

import { createContext, useContext, useState } from 'react';
import "./globals.css";

const ThemeContext = createContext({
  isDark: true,
  toggleTheme: () => {}
});

export const useTheme = () => useContext(ThemeContext);

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isDark, setIsDark] = useState(true);
  
  return (
    <html lang="en">
      <body className={isDark ? 'dark' : 'light'}>
        <ThemeContext.Provider value={{ isDark, toggleTheme: () => setIsDark(!isDark) }}>
          {children}
        </ThemeContext.Provider>
      </body>
    </html>
  );
}
