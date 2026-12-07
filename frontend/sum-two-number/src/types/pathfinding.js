export const CELL_EMPTY = 0;
export const CELL_WALL = 1;

export const MAP_SIZES = [
  { id: '12x18', label: 'Nhỏ', dims: '12 × 18', rows: 12, cols: 18 },
  { id: '18x28', label: 'Vừa', dims: '18 × 28', rows: 18, cols: 28 },
  { id: '24x36', label: 'Lớn', dims: '24 × 36', rows: 24, cols: 36 }
];

export const ALGORITHMS = [
  {
    id: 'ASTAR',
    label: 'A* (A-Star)',
    shortLabel: 'A*',
    formula: 'f(n) = g(n) + h(n)',
    description: 'Tìm kiếm có định hướng tối ưu bằng tổng chi phí thực tế g(n) và ước lượng heuristic h(n).'
  },
  {
    id: 'BIDIRECTIONAL_ASTAR',
    label: 'A* 2 đầu (Bidirectional A*)',
    shortLabel: 'Bidirectional A*',
    formula: 'max(min f_F, min f_B) >= μ',
    description: 'Tìm đồng thời từ Start và Goal, dừng khi cận dưới hai phía chạm cận trên đường đi tốt nhất μ.'
  },
  {
    id: 'WEIGHTED_ASTAR',
    label: 'Weighted A*',
    shortLabel: 'Weighted A*',
    formula: 'f(n) = g(n) + w · h(n)',
    description: 'Nhân trọng số w >= 1 vào heuristic để thu hẹp vùng loang và tăng tốc, đánh đổi tính tối ưu.'
  },
  {
    id: 'DIJKSTRA',
    label: 'Dijkstra',
    shortLabel: 'Dijkstra',
    formula: 'f(n) = g(n)',
    description: 'Trường hợp h(n) = 0 của A*. Luôn tìm ra đường ngắn nhất nhưng mở rộng đều ra mọi hướng.'
  },
  {
    id: 'GREEDY_BEST_FIRST',
    label: 'Greedy Best-First',
    shortLabel: 'Greedy',
    formula: 'f(n) = h(n)',
    description: 'Chỉ xét khoảng cách ước lượng tới đích, đi rất nhanh khi thoáng nhưng dễ kẹt bẫy hoặc không tối ưu.'
  }
];

export const HEURISTICS = [
  {
    id: 'MANHATTAN',
    label: 'Manhattan',
    formula: '|dx| + |dy|',
    note: 'Tối ưu cho di chuyển 4 hướng'
  },
  {
    id: 'EUCLIDEAN',
    label: 'Euclidean',
    formula: '√(dx² + dy²)',
    note: 'Khoảng cách đường chim bay'
  },
  {
    id: 'OCTILE',
    label: 'Octile',
    formula: 'max(dx,dy) + (√2 - 1)·min(dx,dy)',
    note: 'Chuẩn nhất cho di chuyển 8 hướng'
  },
  {
    id: 'CHEBYSHEV',
    label: 'Chebyshev',
    formula: 'max(|dx|, |dy|)',
    note: 'Cận dưới cho lưới 8 hướng'
  }
];

export const DIRECTION_MODES = [
  { id: 'FOUR_WAY', label: '4 hướng (Trên/Dưới/Trái/Phải)' },
  { id: 'EIGHT_WAY', label: '8 hướng (Có đi chéo)' }
];

export const DRAW_TOOLS = [
  { id: 'WALL', label: 'Vẽ tường', color: '#1C1B18' },
  { id: 'ERASE', label: 'Tẩy', color: '#FCFBF8' }
];

export function getAlgorithmMeta(id) {
  return ALGORITHMS.find((a) => a.id === id) || ALGORITHMS[0];
}

export function getHeuristicMeta(id) {
  return HEURISTICS.find((h) => h.id === id) || HEURISTICS[0];
}
