export interface Weighted {
  weight: number;
}

/**
 * Splits items (largest first) into two groups whose total weights are as
 * close as possible. Applied recursively with alternating direction this
 * gives a simple, stable treemap layout without extra dependencies.
 */
export function splitBalanced<T extends Weighted>(items: T[]): [T[], T[]] {
  const sorted = [...items].sort((a, b) => b.weight - a.weight);
  if (sorted.length < 2) return [sorted, []];

  const total = sorted.reduce((s, i) => s + i.weight, 0);
  let acc = 0;
  let bestIndex = 1;
  let bestDiff = Infinity;

  for (let i = 0; i < sorted.length - 1; i++) {
    acc += sorted[i].weight;
    const diff = Math.abs(total / 2 - acc);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIndex = i + 1;
    }
  }
  return [sorted.slice(0, bestIndex), sorted.slice(bestIndex)];
}
