import { CELL_EMPTY, CELL_WALL } from '../types/pathfinding';

export const MAP_SCHEMA_VERSION = 1;
const MIN_DIM = 4;
const MAX_ROWS = 60;
const MAX_COLS = 80;

export function serializeMapScenario({
  name,
  rows,
  cols,
  grid,
  start,
  goal,
  directionMode,
  preventCornerCutting
}) {
  const normalizedGrid = Array.isArray(grid)
    ? grid.map((row) =>
        Array.isArray(row) ? row.map((v) => (v === CELL_WALL ? CELL_WALL : CELL_EMPTY)) : []
      )
    : [];

  return {
    schemaVersion: MAP_SCHEMA_VERSION,
    name: typeof name === 'string' && name.trim() ? name.trim() : `Bản đồ ${rows}×${cols}`,
    exportedAt: new Date().toISOString(),
    rows,
    cols,
    start: { row: start.row, col: start.col },
    goal: { row: goal.row, col: goal.col },
    directionMode: directionMode || 'FOUR_WAY',
    preventCornerCutting: Boolean(preventCornerCutting),
    grid: normalizedGrid
  };
}

function isValidCoord(pt, rows, cols) {
  return (
    pt &&
    typeof pt === 'object' &&
    Number.isInteger(pt.row) &&
    Number.isInteger(pt.col) &&
    pt.row >= 0 &&
    pt.row < rows &&
    pt.col >= 0 &&
    pt.col < cols
  );
}

export function parseMapScenarioJson(rawInput) {
  let data = rawInput;
  if (typeof rawInput === 'string') {
    try {
      data = JSON.parse(rawInput);
    } catch {
      return { ok: false, error: 'Tệp JSON không hợp lệ hoặc sai cú pháp.' };
    }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, error: 'Cấu trúc JSON bản đồ phải là một đối tượng hợp lệ.' };
  }

  const { grid } = data;
  if (!Array.isArray(grid) || grid.length < MIN_DIM || grid.length > MAX_ROWS) {
    return {
      ok: false,
      error: `Ma trận lưới (grid) phải có số hàng từ ${MIN_DIM} đến ${MAX_ROWS}.`
    };
  }

  const inferredCols = Array.isArray(grid[0]) ? grid[0].length : 0;
  if (inferredCols < MIN_DIM || inferredCols > MAX_COLS) {
    return {
      ok: false,
      error: `Ma trận lưới (grid) phải có số cột từ ${MIN_DIM} đến ${MAX_COLS}.`
    };
  }

  const rows = data.rows !== undefined ? data.rows : grid.length;
  const cols = data.cols !== undefined ? data.cols : inferredCols;

  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows !== grid.length || cols !== inferredCols) {
    return {
      ok: false,
      error: 'Kích thước rows/cols không khớp với kích thước thực tế của ma trận grid.'
    };
  }

  const normalizedGrid = [];
  for (let r = 0; r < rows; r++) {
    const rowArr = grid[r];
    if (!Array.isArray(rowArr) || rowArr.length !== cols) {
      return { ok: false, error: `Hàng thứ ${r} của ma trận grid không đủ ${cols} cột.` };
    }
    const cleanRow = [];
    for (let c = 0; c < cols; c++) {
      const val = rowArr[c];
      if (val !== CELL_EMPTY && val !== CELL_WALL) {
        return {
          ok: false,
          error: `Giá trị ô tại (${r}, ${c}) phải là 0 (trống) hoặc 1 (tường).`
        };
      }
      cleanRow.push(val);
    }
    normalizedGrid.push(cleanRow);
  }

  if (!isValidCoord(data.start, rows, cols)) {
    return { ok: false, error: 'Tọa độ Start không hợp lệ hoặc nằm ngoài lưới.' };
  }
  if (!isValidCoord(data.goal, rows, cols)) {
    return { ok: false, error: 'Tọa độ Goal không hợp lệ hoặc nằm ngoài lưới.' };
  }
  if (data.start.row === data.goal.row && data.start.col === data.goal.col) {
    return { ok: false, error: 'Điểm Start và Goal không được trùng nhau.' };
  }
  if (normalizedGrid[data.start.row][data.start.col] === CELL_WALL) {
    return { ok: false, error: 'Điểm Start đang nằm trên ô tường.' };
  }
  if (normalizedGrid[data.goal.row][data.goal.col] === CELL_WALL) {
    return { ok: false, error: 'Điểm Goal đang nằm trên ô tường.' };
  }

  const directionMode =
    data.directionMode === 'FOUR_WAY' || data.directionMode === 'EIGHT_WAY'
      ? data.directionMode
      : undefined;

  const preventCornerCutting =
    typeof data.preventCornerCutting === 'boolean' ? data.preventCornerCutting : undefined;

  return {
    ok: true,
    scenario: {
      name:
        typeof data.name === 'string' && data.name.trim()
          ? data.name.trim()
          : `Bản đồ nhập ${rows}×${cols}`,
      rows,
      cols,
      grid: normalizedGrid,
      start: { row: data.start.row, col: data.start.col },
      goal: { row: data.goal.row, col: data.goal.col },
      directionMode,
      preventCornerCutting
    }
  };
}

export function downloadMapJsonFile(scenario) {
  const json = JSON.stringify(scenario, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const safeSlug = String(scenario.name || 'custom')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'custom';

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `pathfinding-map-${safeSlug}-${scenario.rows}x${scenario.cols}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
