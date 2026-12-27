// The characters of the easter eggs, built from little cubes. Each part is a list of boxes
// [x, y, z, width, height, depth, colour] that turns around its pivot. y is up, z is towards the viewer.
const NAVY = '#1b2456', WHITE = '#f8f3e8', GOLD = '#f4b82e', PINK = '#f0a3a0', RED = '#d4331f', DARK = '#0d1020', GREEN = '#7dffa0', WOOD = '#a5683a', STEEL = '#c9ccd6';

export const cow = {
  height: 24,
  parts: {
    body: { at: [0, 0, 0], boxes: [
      [-5, 4, -3, 10, 9, 6, WHITE], [-5, 8, -3, 4, 4, 6, NAVY], [2, 5, -3, 3, 4, 3, NAVY], [-2, 4, 3, 4, 3, 1, PINK],
      [-1, 5, -4, 2, 6, 1, NAVY], // tail
      [-3, 12, 3, 6, 1, 1, RED], [-1, 10, 3, 2, 2, 2, GOLD], // collar and bell
    ] },
    head: { at: [0, 13, 0], boxes: [
      [-4, 0, -3, 8, 7, 7, WHITE], [1, 3, -3, 3, 4, 7, NAVY], [-3, 0, 4, 6, 3, 2, PINK], [-2, 1, 6, 1, 1, 1, NAVY], [1, 1, 6, 1, 1, 1, NAVY],
      [-3, 4, 4, 2, 2, 1, WHITE], [1, 4, 4, 2, 2, 1, WHITE], [-2, 4, 4, 1, 2, 1, DARK], [1, 4, 4, 1, 2, 1, DARK],
      [-7, 4, 0, 3, 2, 1, NAVY], [4, 4, 0, 3, 2, 1, WHITE], [-4, 7, 0, 1, 3, 1, GOLD], [3, 7, 0, 1, 3, 1, GOLD],
    ] },
    legL: { at: [-3, 5, 0], boxes: [[-2, -5, -1, 3, 5, 3, WHITE], [-2, -5, -1, 3, 1, 4, NAVY]] },
    legR: { at: [3, 5, 0], boxes: [[-1, -5, -1, 3, 5, 3, WHITE], [-1, -5, -1, 3, 1, 4, NAVY]] },
    armL: { at: [-6, 12, 0], boxes: [[-1, -6, -1, 2, 7, 3, WHITE], [-1, -7, -1, 2, 1, 3, NAVY]] },
    armR: { at: [6, 12, 0], boxes: [[-1, -6, -1, 2, 7, 3, NAVY], [-1, -7, -1, 2, 1, 3, WHITE]] },
    // a mallet made from the gold Enter key
    mallet: { at: [6, 12, 0], boxes: [[0, -6, 2, 1, 1, 9, WOOD], [-2, -9, 11, 5, 7, 3, GOLD], [-1, -8, 14, 3, 1, 1, NAVY]] },
    cape: { at: [0, 13, -4], boxes: [[-5, -11, -1, 10, 11, 1, RED], [-4, -12, -1, 8, 1, 1, RED], [-1, -7, -2, 2, 3, 1, GOLD]] },
  },
};

// Patch: an old monitor on legs. He fixes bugs with a beam from his screen.
export const patch = {
  height: 26,
  parts: {
    body: { at: [0, 0, 0], boxes: [[-3, 6, -2, 7, 6, 5, GOLD], [-3, 6, -2, 7, 1, 5, NAVY], [-1, 8, 3, 3, 3, 1, RED], [0, 9, 4, 1, 1, 1, WHITE], [-1, 12, -1, 3, 1, 3, STEEL]] },
    head: { at: [0, 13, 0], boxes: [
      [-6, 0, -4, 13, 10, 7, WHITE], [-5, 1, 3, 11, 8, 1, STEEL], [-4, 2, 3, 9, 6, 1, DARK], [-4, 2, -6, 9, 6, 2, STEEL],
      [-3, 4, 4, 2, 3, 1, GREEN], [2, 4, 4, 2, 3, 1, GREEN], [-1, 2, 4, 3, 1, 1, GREEN],
      [4, 10, -1, 1, 3, 1, STEEL], [3, 13, -2, 3, 2, 3, RED],
    ] },
    legL: { at: [-2, 6, 0], boxes: [[-1, -5, -1, 2, 5, 3, NAVY], [-2, -6, -1, 4, 2, 5, RED]] },
    legR: { at: [3, 6, 0], boxes: [[-1, -5, -1, 2, 5, 3, NAVY], [-1, -6, -1, 4, 2, 5, RED]] },
    armL: { at: [-4, 11, 0], boxes: [[-1, -5, 0, 2, 5, 2, STEEL], [-2, -8, -1, 3, 3, 4, NAVY]] },
    armR: { at: [5, 11, 0], boxes: [[-1, -5, 0, 2, 5, 2, STEEL], [-1, -8, -1, 3, 3, 4, NAVY]] },
  },
};

export const bug = {
  height: 9,
  parts: {
    body: { at: [0, 0, 0], boxes: [
      [-4, 2, -5, 8, 5, 9, RED], [-3, 7, -4, 6, 1, 7, RED], [0, 3, -5, 1, 5, 9, DARK], [-4, 4, -3, 2, 2, 2, DARK], [2, 5, -1, 2, 2, 2, DARK],
      [-3, 2, 4, 6, 4, 3, DARK], [-2, 4, 7, 1, 1, 1, WHITE], [1, 4, 7, 1, 1, 1, WHITE], [-3, 6, 6, 1, 3, 1, DARK], [2, 6, 6, 1, 3, 1, DARK],
    ] },
    legL: { at: [-4, 3, 0], boxes: [-4, 0, 3].flatMap((z) => [[-3, -1, z, 3, 1, 1, DARK], [-3, -3, z, 1, 2, 1, DARK]]) },
    legR: { at: [4, 3, 0], boxes: [-4, 0, 3].flatMap((z) => [[0, -1, z, 3, 1, 1, DARK], [2, -3, z, 1, 2, 1, DARK]]) },
  },
};

/** The cubes of one part that can be seen: [x, y, z, colour]. A later box paints over an earlier one. */
export function cubes({ boxes }) {
  const grid = new Map(), id = (x, y, z) => `${x},${y},${z}`;
  for (const [x, y, z, w, h, d, c] of boxes) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) grid.set(id(x + i, y + j, z + k), [x + i, y + j, z + k, c]);
  return [...grid.values()].filter(([x, y, z]) => ![[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].every(([a, b, c]) => grid.has(id(x + a, y + b, z + c))));
}
