import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';

export type Child = {
  id: string;
  family_id: string;
  name: string;
  birthdate: string;
  gender: 'boy' | 'girl';
  avatar_url: string | null;
};

type AppState = {
  session: Session | null;
  activeChild: Child | null;
  setSession: (s: Session | null) => void;
  setActiveChild: (c: Child | null) => void;
};

export const useAppStore = create<AppState>((set) => ({
  session: null,
  activeChild: null,
  setSession: (session) => set({ session }),
  setActiveChild: (activeChild) => set({ activeChild }),
}));
