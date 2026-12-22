const WHOLE = 100;

// More than the whole still fills only the bar.
export function percentOf(done: number, total: number) {
  return Math.min(WHOLE, (done / total) * WHOLE);
}
