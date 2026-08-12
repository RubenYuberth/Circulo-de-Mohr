import type { StressState } from './stress';

export type Subscriber = (state: StressState) => void;

export interface AppState {
  get(): StressState;
  set(partial: Partial<StressState>): void;
  subscribe(fn: Subscriber): () => void;
}

export function createState(initial: StressState): AppState {
  let state = { ...initial };
  const subs = new Set<Subscriber>();

  return {
    get: () => ({ ...state }),
    set(partial) {
      state = { ...state, ...partial };
      for (const fn of subs) fn(state);
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}
