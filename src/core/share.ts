import type { Played } from './run';

/** Emoji grid like a daily word game: one square per round. */
export function grid(played: Played[], total: number): string {
  const cells: string[] = played.map((p) => (p.won ? '🟩' : '🟥'));
  while (cells.length < total) cells.push('⬜');
  return cells.join('');
}
