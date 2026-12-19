'use client';

import { createContext, useContext } from 'react';

export interface ShellState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const ShellContext = createContext<ShellState>({ open: false, setOpen: () => {} });
export const useShell = () => useContext(ShellContext);
