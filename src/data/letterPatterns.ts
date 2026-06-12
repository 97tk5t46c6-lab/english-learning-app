// Letter patterns: 5 columns × 6 rows grid
// '#' = brick, '.' = empty
const RAW: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '###..', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#...#'],
  S: ['.###.', '#...#', '#....', '.###.', '....#', '.###.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '.#.#.', '..#..', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '.#.#.', '..#..', '..#..', '.#.#.', '#...#'],
  Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#####'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....'],
  "'": ['..#..', '..#..', '.....', '.....', '.....', '.....'],
}

// Brick size in pixels (used for layout calculations)
export const BRICK_W = 16
export const BRICK_H = 13
export const BRICK_GAP = 2
export const LETTER_GAP = 6 // gap between letters

export interface BrickTarget {
  id: string
  x: number
  y: number
  color: string
}

const COLORS = ['#E3000B', '#0051A8', '#FFD500', '#00852B', '#FF8C00', '#FFFFFF', '#6B3FA0']

export function getWordBricks(word: string): BrickTarget[] {
  const bricks: BrickTarget[] = []
  const upper = word.toUpperCase()
  let offsetX = 0
  let brickIndex = 0

  for (const char of upper) {
    const pattern = RAW[char]
    if (!pattern) {
      offsetX += (BRICK_W + BRICK_GAP) * 3 + LETTER_GAP
      continue
    }
    for (let row = 0; row < pattern.length; row++) {
      for (let col = 0; col < pattern[row].length; col++) {
        if (pattern[row][col] === '#') {
          bricks.push({
            id: `${brickIndex}`,
            x: offsetX + col * (BRICK_W + BRICK_GAP),
            y: row * (BRICK_H + BRICK_GAP),
            color: COLORS[brickIndex % COLORS.length],
          })
          brickIndex++
        }
      }
    }
    offsetX += (BRICK_W + BRICK_GAP) * 5 + LETTER_GAP
  }

  return bricks
}

export function getWordWidth(word: string): number {
  let width = 0
  for (const char of word.toUpperCase()) {
    if (RAW[char]) {
      width += (BRICK_W + BRICK_GAP) * 5 + LETTER_GAP
    } else {
      width += (BRICK_W + BRICK_GAP) * 3 + LETTER_GAP
    }
  }
  return width - LETTER_GAP
}

export function getWordHeight(): number {
  return (BRICK_H + BRICK_GAP) * 6 - BRICK_GAP
}
