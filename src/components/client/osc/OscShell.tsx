'use client';

import React from 'react';
import { ThemeProvider } from '../ThemeProvider';
import s from '../osc.module.css';

/**
 * The public site uses a fixed oscilloscope palette. It is still passed through
 * ThemeProvider so shared pieces that read --theme-* vars (QR modal, markdown
 * preview) match the design.
 */
export const OSC_THEME = {
  colors: {
    primary: '#f2d230',
    secondary: '#34e0d0',
    accent: '#34e0d0',
    background: '#0a0c0b',
    surface: '#0f1211',
    text: '#e6ebe8',
    muted: '#9ba5a0',
    border: '#2d3538',
  },
  layout: { cardBorderRadius: '6px' },
};

export function OscShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider themeConfig={OSC_THEME}>
      <div className={s.root}>{children}</div>
    </ThemeProvider>
  );
}
