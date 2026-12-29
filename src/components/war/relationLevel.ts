/** One plain label for how two countries stand. */
export function level(score: number, atWar: boolean, allied: boolean): [string, string] {
  if (atWar) return ['حرب', '#c0503c'];
  if (allied) return ['حليف', '#4f9d69'];
  if (score <= -30) return ['عدو', '#c0604a'];
  if (score < -10) return ['متوتر', '#d18a3a'];
  if (score < 25) return ['محايد', '#8a9a90'];
  return ['صديق', '#6fae7c'];
}
