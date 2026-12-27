// Geometry of the branches that join a homepage row to its detail panel.
// Points are viewport (client) coordinates.

export interface Point {
  x: number;
  y: number;
}

// An S-curve that leaves the start and meets the end horizontally, so
// branches to items above and below the row fan out from one point.
export function branchPath(start: Point, end: Point): string {
  const bend = (end.x - start.x) / 2;

  return `M ${start.x} ${start.y} C ${start.x + bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`;
}

// The middle of an element's left or right edge.
export function edgeMiddle(rect: DOMRect, side: 'left' | 'right'): Point {
  return { x: rect[side], y: rect.top + rect.height / 2 };
}
