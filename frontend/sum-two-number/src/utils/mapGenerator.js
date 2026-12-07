import { CELL_EMPTY, CELL_WALL } from '../types/pathfinding';

export function createEmptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(CELL_EMPTY));
}

export function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

export function createStarterSetup(rows = 18, cols = 28) {
  const grid = createEmptyGrid(rows, cols);
  const start = {
    row: Math.floor(rows / 2),
    col: Math.max(1, Math.floor(cols * 0.14))
  };
  const goal = {
    row: Math.floor(rows / 2),
    col: Math.min(cols - 2, Math.floor(cols * 0.85))
  };

  const midCol = Math.floor(cols / 2);
  const wallTop = Math.max(1, Math.floor(rows * 0.22));
  const wallBottom = Math.min(rows - 2, Math.floor(rows * 0.78));

  for (let r = wallTop; r <= wallBottom; r++) {
    if (
      !(r === start.row && midCol === start.col) &&
      !(r === goal.row && midCol === goal.col)
    ) {
      grid[r][midCol] = CELL_WALL;
    }
  }

  return { grid, start, goal };
}

function clearEndpointVicinity(grid, rows, cols, start, goal) {
  const dirs = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];
  for (const pt of [start, goal]) {
    if (!pt) continue;
    for (const [dr, dc] of dirs) {
      const nr = pt.row + dr;
      const nc = pt.col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        grid[nr][nc] = CELL_EMPTY;
      }
    }
  }
}

export function generateMaze(rows, cols, start, goal) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(CELL_WALL));

  const startRow = start.row % 2 === 1 ? start.row : Math.max(1, Math.min(rows - 2, start.row));
  const startCol = start.col % 2 === 1 ? start.col : Math.max(1, Math.min(cols - 2, start.col));

  const stack = [[startRow, startCol]];
  grid[startRow][startCol] = CELL_EMPTY;

  const stepDirs = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2]
  ];

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const shuffled = [...stepDirs].sort(() => Math.random() - 0.5);
    let carved = false;

    for (const [dr, dc] of shuffled) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && grid[nr][nc] === CELL_WALL) {
        grid[r + dr / 2][c + dc / 2] = CELL_EMPTY;
        grid[nr][nc] = CELL_EMPTY;
        stack.push([nr, nc]);
        carved = true;
        break;
      }
    }

    if (!carved) {
      stack.pop();
    }
  }

  // Ensure Start and Goal and their immediate neighbors are walkable so maze connects cleanly
  clearEndpointVicinity(grid, rows, cols, start, goal);

  // Add subtle cross-connections (~8%) so algorithms can show alternative paths
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (grid[r][c] === CELL_WALL && Math.random() < 0.08) {
        const horizOpen = grid[r][c - 1] === CELL_EMPTY && grid[r][c + 1] === CELL_EMPTY;
        const vertOpen = grid[r - 1][c] === CELL_EMPTY && grid[r + 1][c] === CELL_EMPTY;
        if (horizOpen || vertOpen) {
          grid[r][c] = CELL_EMPTY;
        }
      }
    }
  }

  return grid;
}

export function generateRandomObstacles(rows, cols, start, goal, density = 0.28) {
  const grid = createEmptyGrid(rows, cols);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() < density) {
        grid[r][c] = CELL_WALL;
      }
    }
  }

  clearEndpointVicinity(grid, rows, cols, start, goal);
  return grid;
}
