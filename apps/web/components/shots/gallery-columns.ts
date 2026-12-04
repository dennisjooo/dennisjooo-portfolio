// Each item goes to the shortest column so far. Placement only looks at earlier items,
// so appending a page never moves a shot that is already on screen.
export function splitIntoColumns<T>(
  items: readonly T[],
  count: number,
  heightOf: (item: T) => number,
): T[][] {
  const columns = Array.from({ length: count }, (): T[] => []);
  const heights = columns.map(() => 0);
  for (const item of items) {
    let shortest = 0;
    heights.forEach((height, index) => {
      if (height < (heights[shortest] ?? 0)) shortest = index;
    });
    columns[shortest]?.push(item);
    heights[shortest] = (heights[shortest] ?? 0) + heightOf(item);
  }
  return columns;
}
