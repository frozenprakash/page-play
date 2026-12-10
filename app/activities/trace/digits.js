// How each numeral is written: its strokes, in the order and direction a child is taught.
// The four kinds of line (standing, sleeping, slanting, curved) are at the end, written the same way.
//
// A stroke is one movement of the pencil, given as [x, y] points on a grid
// 12 wide and 20 tall. x grows to the right and y grows downwards.
// The line bends smoothly through the points. A point written twice in a row is a sharp corner.

export const GRID = { width: 12, height: 20 };

export const DIGITS = {
  // Start at the top, go round to the left and back up.
  "0": [
    [[6, 0], [1.8, 2.4], [0.5, 10], [1.8, 17.6], [6, 20], [10.2, 17.6], [11.5, 10], [10.2, 2.4], [6, 0]],
  ],
  // A small flag up to the top, then straight down.
  "1": [
    [[4, 5], [8, 0], [8, 0], [8, 20]],
  ],
  // Over the top, slide down to the left, then along the floor.
  "2": [
    [[1, 4.5], [2.5, 1.5], [6, 0], [9.5, 1.5], [11, 5], [9.5, 8.5], [5, 14], [0.5, 20], [0.5, 20], [11, 20]],
  ],
  // Round the top bump, in to the middle, then round the bigger bottom bump.
  "3": [
    [
      [1, 3], [3, 0.7], [5.5, 0], [9, 1.5], [10.5, 5], [9, 8.5], [5.5, 10], [5.5, 10],
      [9.7, 11.5], [11.5, 15], [9.7, 18.5], [5.5, 20], [1, 17.5],
    ],
  ],
  // Down and across, then one tall line down.
  "4": [
    [[5, 0], [0.5, 13], [0.5, 13], [11.5, 13]],
    [[8.5, 0], [8.5, 20]],
  ],
  // Down, round the tummy, then the hat on top.
  "5": [
    [[2, 0], [1.5, 9], [1.5, 9], [5.5, 8], [9.7, 9.8], [11.5, 14], [9.7, 18.2], [5.5, 20], [2.5, 19.2], [0.5, 17]],
    [[2, 0], [10.5, 0]],
  ],
  // A long curve down, then curl round into a ball.
  "6": [
    [
      [9.5, 0.5], [5, 3.5], [1.5, 9], [0.5, 14], [2.1, 18.2], [6, 20],
      [9.9, 18.2], [11.5, 14], [9.9, 9.8], [6, 8], [2.8, 9.2], [1, 11.8],
    ],
  ],
  // Along the top, then slide down.
  "7": [
    [[0.5, 0], [11.5, 0], [11.5, 0], [4.5, 20]],
  ],
  // Make an S, then climb back up to the start.
  "8": [
    [
      [9.2, 1.5], [6, 0], [2.8, 1.5], [1.5, 5], [2.8, 8.5], [6, 10], [9.9, 11.5], [11.5, 15], [9.9, 18.5],
      [6, 20], [2.1, 18.5], [0.5, 15], [2.1, 11.5], [6, 10], [9.2, 8.5], [10.5, 5], [9.2, 1.5],
    ],
  ],
  // Round the ball and back to the start, then straight down.
  "9": [
    [
      [11.5, 6], [9.9, 1.8], [6, 0], [2.1, 1.8], [0.5, 6], [2.1, 10.2], [6, 12], [9.9, 10.2], [11.5, 6],
      [11.5, 6], [11.5, 20],
    ],
  ],

  // The kinds of line. Each is one stroke.
  // Straight down, like a pole.
  standing: [
    [[6, 0], [6, 20]],
  ],
  // Left to right, like the floor.
  sleeping: [
    [[0, 10], [12, 10]],
  ],
  // From the top, sliding down to the left, like a slide.
  slanting: [
    [[11.5, 1], [0.5, 19]],
  ],
  // Up and over, like a rainbow.
  curved: [
    [[0.5, 14], [2.6, 9], [6, 6.5], [9.4, 9], [11.5, 14]],
  ],
};
