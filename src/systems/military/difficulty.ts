export type Difficulty = 'easy' | 'medium' | 'hard';

/** How rivals behave. `every`: act once in so many monthly turns; `grace`: quiet turns at the start; `margin`: extra units they wait for before marching. */
export const RIVALS: Record<Difficulty, { every: number; grace: number; margin: number; recruits: number }> = {
  easy: { every: 2, grace: 6, margin: 4, recruits: 1 },
  medium: { every: 1, grace: 0, margin: 2, recruits: 1 },
  hard: { every: 1, grace: 0, margin: 1, recruits: 2 },
};

const KEY = 'wd-difficulty';
const read = (): Difficulty => { try { const v = localStorage.getItem(KEY); return v === 'easy' || v === 'hard' ? v : 'medium'; } catch { return 'medium'; } };
let current = read();

export const difficulty = () => current;
export function setDifficulty(value: Difficulty) {
  current = value;
  try { localStorage.setItem(KEY, value); } catch { /* kept for this session only */ }
}
