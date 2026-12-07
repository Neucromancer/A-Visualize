import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import { comparePathfinding, fetchPresetMaps, solvePathfinding } from './api/pathfindingApi';

jest.mock('./api/pathfindingApi', () => ({
  solvePathfinding: jest.fn(),
  comparePathfinding: jest.fn(),
  fetchPresetMaps: jest.fn()
}));

const MOCK_PRESETS = [
  {
    id: 'u-trap',
    name: 'Bẫy chữ U (U-Trap)',
    description: 'Thử thách kinh điển giữa Greedy và A*.',
    rows: 12,
    cols: 18,
    start: { row: 6, col: 3 },
    goal: { row: 6, col: 14 },
    grid: Array.from({ length: 12 }, () => Array(18).fill(0))
  }
];

beforeEach(() => {
  jest.clearAllMocks();
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  fetchPresetMaps.mockResolvedValue(MOCK_PRESETS);
});

test('renders Canvas-first layout with Level 2 Map Builder and Config triggers', async () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /Minh họa Thuật toán A\*/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'A*' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Dijkstra' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Greedy Best-First' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Weighted A*' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Bidirectional A*' })).toBeInTheDocument();

  expect(screen.getByRole('button', { name: 'Chạy' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Đặt lại' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Vẽ tường' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Tẩy' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Xóa vết chạy' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Xóa tường' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Bản đồ/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Cấu hình/i })).toBeInTheDocument();

  expect(screen.getByRole('grid', { name: /Lưới tìm đường 18×28/i })).toBeInTheDocument();
  expect(screen.getByText(/Trạng thái/i)).toBeInTheDocument();
  expect(screen.getByText(/Nodes Expanded/i)).toBeInTheDocument();
  expect(screen.getByText(/Path Cost/i)).toBeInTheDocument();
  expect(screen.getByText(/Time \(ms\)/i)).toBeInTheDocument();

  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));
});

test('config popover auto-suggests Octile on 8-way, toggles corner cutting, and shows weight slider only for Weighted A*', async () => {
  solvePathfinding.mockResolvedValueOnce({
    algorithm: 'WEIGHTED_ASTAR',
    heuristic: 'OCTILE',
    weight: 1.8,
    steps: [
      {
        stepIndex: 0,
        direction: 'FORWARD',
        current: { row: 9, col: 4, g: 0, h: 19, f: 34.2 },
        closed: { row: 9, col: 4, g: 0, h: 19, f: 34.2 },
        opened: []
      }
    ],
    path: [
      { row: 9, col: 4 },
      { row: 9, col: 23 }
    ],
    meetingPoint: null,
    metrics: {
      nodesExpanded: 16,
      nodesGenerated: 29,
      totalSteps: 1,
      pathLength: 20,
      pathCost: 19,
      executionTimeMs: 0.92,
      pathFound: true,
      optimalGuaranteed: false
    }
  });

  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  // Open config popover while A* is active -> weight slider must NOT be shown
  fireEvent.click(screen.getByRole('button', { name: /Cấu hình/i }));
  expect(screen.queryByRole('slider', { name: /Trọng số w/i })).not.toBeInTheDocument();

  // Switch to 8-way -> auto-suggests Octile
  fireEvent.click(screen.getByRole('button', { name: '8 hướng (chéo)' }));
  expect(
    screen.getByText(/Đã gợi ý chuyển sang Octile cho di chuyển 8 hướng/i)
  ).toBeInTheDocument();

  // Turn off Prevent Corner Cutting
  const cornerSwitch = screen.getByRole('switch', { name: /Chặn cắt góc tường/i });
  expect(cornerSwitch).toBeChecked();
  fireEvent.click(cornerSwitch);
  expect(cornerSwitch).not.toBeChecked();

  // Close popover, switch to Weighted A*, reopen -> slider IS shown
  fireEvent.keyDown(document.activeElement || document.body, { key: 'Escape' });
  fireEvent.click(screen.getByRole('button', { name: 'Weighted A*' }));
  fireEvent.click(screen.getByRole('button', { name: /Cấu hình/i }));
  expect(screen.getByRole('slider', { name: /Trọng số w/i })).toBeInTheDocument();
  fireEvent.keyDown(document.activeElement || document.body, { key: 'Escape' });

  // Run solve and assert Level 2 payload parameters
  fireEvent.click(screen.getByRole('button', { name: 'Chạy' }));
  await waitFor(() => expect(solvePathfinding).toHaveBeenCalledTimes(1));

  expect(solvePathfinding).toHaveBeenCalledWith(
    expect.objectContaining({
      algorithm: 'WEIGHTED_ASTAR',
      directionMode: 'EIGHT_WAY',
      heuristic: 'OCTILE',
      weight: 1.8,
      preventCornerCutting: false
    })
  );
  expect(await screen.findByText('Tìm thấy')).toBeInTheDocument();
});

test('map builder popover loads presets, changes grid size, and triggers maze/random generators', async () => {
  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  fireEvent.click(screen.getByRole('button', { name: /Bản đồ/i }));
  const presetBtn = await screen.findByRole('button', { name: /Bẫy chữ U \(U-Trap\)/i });
  fireEvent.click(presetBtn);

  // Preset updates grid dimensions to 12x18 and shows preset name in summary caption
  expect(screen.getByRole('grid', { name: /Lưới tìm đường 12×18/i })).toBeInTheDocument();
  expect(screen.getByText(/Bẫy chữ U \(U-Trap\) · 12×18/i)).toBeInTheDocument();

  // Reopen Map Builder -> change size to Lớn (24x36), then generate maze & random obstacles
  fireEvent.click(screen.getByRole('button', { name: /Bản đồ/i }));
  fireEvent.click(screen.getByRole('button', { name: /Lớn/i }));
  expect(screen.getByRole('grid', { name: /Lưới tìm đường 24×36/i, hidden: true })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Sinh mê cung' }));
  expect(await screen.findByRole('grid', { name: /Lưới tìm đường 24×36/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Bản đồ/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Vật cản ngẫu nhiên' }));
  expect(await screen.findByRole('grid', { name: /Lưới tìm đường 24×36/i })).toBeInTheDocument();
});

test('renders distinct Bidirectional A* legend and meeting node marker after solving', async () => {
  solvePathfinding.mockResolvedValueOnce({
    algorithm: 'BIDIRECTIONAL_ASTAR',
    heuristic: 'MANHATTAN',
    weight: 1.0,
    steps: [
      {
        stepIndex: 0,
        direction: 'FORWARD',
        current: { row: 9, col: 4, g: 0, h: 19, f: 19 },
        closed: { row: 9, col: 4, g: 0, h: 19, f: 19 },
        opened: [{ row: 9, col: 5, g: 1, h: 18, f: 19 }],
        meetingNode: { row: 9, col: 14, g: 10, h: 9, f: 19 }
      }
    ],
    path: [
      { row: 9, col: 4 },
      { row: 9, col: 14 },
      { row: 9, col: 23 }
    ],
    meetingPoint: { row: 9, col: 14 },
    metrics: {
      nodesExpanded: 18,
      nodesGenerated: 32,
      totalSteps: 1,
      pathLength: 20,
      pathCost: 19,
      executionTimeMs: 1.15,
      pathFound: true,
      optimalGuaranteed: true
    }
  });

  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  fireEvent.click(screen.getByRole('button', { name: 'Bidirectional A*' }));
  expect(screen.getByText('Forward (Open)')).toBeInTheDocument();
  expect(screen.getByText('Forward (Closed)')).toBeInTheDocument();
  expect(screen.getByText('Backward (Open)')).toBeInTheDocument();
  expect(screen.getByText('Backward (Closed)')).toBeInTheDocument();
  expect(screen.getByText(/Gặp nhau ★/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Chạy' }));
  expect(await screen.findByText('Tìm thấy')).toBeInTheDocument();
  expect(screen.getByTestId('meeting-node-badge')).toBeInTheDocument();
});

test('shows clear error banner when backend /solve fails', async () => {
  solvePathfinding.mockRejectedValueOnce(
    new Error('Không kết nối được Backend tại http://localhost:8080/api/pathfinding')
  );

  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  fireEvent.click(screen.getByRole('button', { name: 'Chạy' }));
  expect(await screen.findByText(/Không kết nối được Backend/i)).toBeInTheDocument();
  expect(screen.getByText('Lỗi kết nối')).toBeInTheDocument();
});

test('Level 3: TimelineDock steps through trace, InspectorDrawer shows StepEvent/Relaxation/PQ, and cell pinning works', async () => {
  solvePathfinding.mockResolvedValueOnce({
    algorithm: 'ASTAR',
    heuristic: 'MANHATTAN',
    weight: 1.0,
    steps: [
      {
        stepIndex: 0,
        direction: 'FORWARD',
        current: { row: 9, col: 4, g: 0, h: 19, f: 19, parentRow: null, parentCol: null },
        closed: { row: 9, col: 4 },
        opened: [{ row: 9, col: 5, g: 1, h: 18, f: 19, parentRow: 9, parentCol: 4 }],
        message: 'Bước 1: Mở rộng ô xuất phát (9, 4).',
        evaluations: [
          {
            row: 9,
            col: 5,
            edgeCost: 1,
            prevG: null,
            tentativeG: 1,
            h: 18,
            f: 19,
            outcome: 'PUSH_NEW',
            reason: 'Đưa vào Priority Queue'
          }
        ]
      },
      {
        stepIndex: 1,
        direction: 'FORWARD',
        current: { row: 9, col: 5, g: 1, h: 18, f: 19, parentRow: 9, parentCol: 4 },
        closed: { row: 9, col: 5 },
        opened: [{ row: 8, col: 5, g: 2, h: 19, f: 21, parentRow: 9, parentCol: 5 }],
        message: 'Bước 2: Cập nhật đường tốt hơn cho ô lân cận (8, 5).',
        evaluations: [
          {
            row: 8,
            col: 5,
            edgeCost: 1,
            prevG: 4,
            tentativeG: 2,
            h: 19,
            f: 21,
            outcome: 'RELAX_UPDATE',
            reason: 'Tìm thấy g nhỏ hơn'
          }
        ]
      },
      {
        stepIndex: 2,
        direction: 'FORWARD',
        current: { row: 9, col: 23, g: 19, h: 0, f: 19, parentRow: 9, parentCol: 22 },
        closed: { row: 9, col: 23 },
        opened: [],
        message: 'Bước 3: Đã chạm Goal (9, 23).',
        evaluations: []
      }
    ],
    path: [
      { row: 9, col: 4 },
      { row: 9, col: 5 },
      { row: 9, col: 23 }
    ],
    meetingPoint: null,
    metrics: {
      nodesExpanded: 3,
      nodesGenerated: 5,
      totalSteps: 3,
      pathLength: 3,
      pathCost: 19,
      executionTimeMs: 0.85,
      pathFound: true,
      optimalGuaranteed: true
    }
  });

  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  // Drawer is collapsed by default
  expect(screen.queryByRole('complementary', { name: /Bảng soi thuật toán từng bước/i })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Chạy' }));
  // Wait for TimelineDock to appear, then pause playback cleanly
  const pauseBtn = await screen.findByRole('button', { name: 'Tạm dừng' });
  fireEvent.click(pauseBtn);

  expect(screen.getByRole('slider', { name: 'Tua bước thuật toán' })).toBeInTheDocument();
  const speedCombo = screen.getByRole('combobox', { name: 'Tốc độ phát' });
  expect(speedCombo).toBeInTheDocument();

  // Verify ultra-slow speeds (0.25x, 0.1x, 0.05x) exist and can be selected
  fireEvent.mouseDown(speedCombo);
  const speedList = screen.getByRole('listbox');
  expect(within(speedList).getByText('0.25x (240ms)')).toBeInTheDocument();
  expect(within(speedList).getByText('0.1x (600ms)')).toBeInTheDocument();
  const ultraSlowOpt = within(speedList).getByText('0.05x (1200ms)');
  expect(ultraSlowOpt).toBeInTheDocument();
  fireEvent.click(ultraSlowOpt);
  expect(speedCombo).toHaveTextContent('0.05x (1200ms)');

  // Open InspectorDrawer
  fireEvent.click(screen.getByRole('button', { name: 'Soi thuật toán' }));
  expect(screen.getByRole('complementary', { name: /Bảng soi thuật toán từng bước/i })).toBeInTheDocument();

  // Jump to Start -> step 1/3
  fireEvent.click(screen.getByRole('button', { name: 'Về đầu' }));
  expect(screen.getByText('Bước 1 / 3')).toBeInTheDocument();
  expect(screen.getByText('Bước 1: Mở rộng ô xuất phát (9, 4).')).toBeInTheDocument();
  expect(screen.getByText('PUSH MỚI')).toBeInTheDocument();
  expect(screen.getByText('Priority Queue — Open Set')).toBeInTheDocument();

  // Step forward -> step 2/3
  fireEvent.click(screen.getByRole('button', { name: 'Tiến 1 bước' }));
  expect(screen.getByText('Bước 2 / 3')).toBeInTheDocument();
  expect(screen.getByText('Bước 2: Cập nhật đường tốt hơn cho ô lân cận (8, 5).')).toBeInTheDocument();
  expect(screen.getByText('RELAX (GIẢM g)')).toBeInTheDocument();

  // Toggle "Hiện f" -> cell (8, 5) displays f = 21 directly on grid
  fireEvent.click(screen.getByRole('button', { name: 'Hiện f' }));
  const cell85 = document.querySelector('[data-row="8"][data-col="5"]');
  expect(cell85).toHaveTextContent('21');

  // Pin cell (8, 5) via Soi ô tool without invalidating trace
  fireEvent.click(screen.getByRole('button', { name: 'Soi ô' }));
  fireEvent.pointerDown(cell85);
  expect(screen.getByText('Đã ghim')).toBeInTheDocument();
  expect(screen.getByText(/Parent: \(9, 5\)/i)).toBeInTheDocument();
  expect(screen.getByText('Bước 2 / 3')).toBeInTheDocument();

  // Close drawer cleanly
  fireEvent.click(screen.getByRole('button', { name: 'Đóng bảng soi thuật toán' }));
  expect(screen.queryByRole('complementary', { name: /Bảng soi thuật toán từng bước/i })).not.toBeInTheDocument();
});

test('Level 4: separates Single vs Compare mode, synchronizes wall drawing across Dual Grid, and renders ComparisonCard with deltas', async () => {
  comparePathfinding.mockResolvedValueOnce({
    first: {
      algorithm: 'ASTAR',
      heuristic: 'MANHATTAN',
      weight: 1.0,
      steps: [
        {
          stepIndex: 0,
          direction: 'FORWARD',
          current: { row: 9, col: 4, g: 0, h: 19, f: 19 },
          closed: { row: 9, col: 4, g: 0, h: 19, f: 19 },
          opened: [{ row: 9, col: 5, g: 1, h: 18, f: 19 }]
        },
        {
          stepIndex: 1,
          direction: 'FORWARD',
          current: { row: 9, col: 23, g: 19, h: 0, f: 19 },
          closed: { row: 9, col: 23, g: 19, h: 0, f: 19 },
          opened: []
        }
      ],
      path: [
        { row: 9, col: 4 },
        { row: 9, col: 23 }
      ],
      meetingPoint: null,
      metrics: {
        nodesExpanded: 100,
        nodesGenerated: 140,
        totalSteps: 2,
        pathLength: 20,
        pathCost: 20,
        executionTimeMs: 1.5,
        pathFound: true,
        optimalGuaranteed: true
      }
    },
    second: {
      algorithm: 'WEIGHTED_ASTAR',
      heuristic: 'OCTILE',
      weight: 1.8,
      steps: [
        {
          stepIndex: 0,
          direction: 'FORWARD',
          current: { row: 9, col: 4, g: 0, h: 19, f: 34.2 },
          closed: { row: 9, col: 4, g: 0, h: 19, f: 34.2 },
          opened: []
        },
        {
          stepIndex: 1,
          direction: 'FORWARD',
          current: { row: 9, col: 15, g: 12, h: 8, f: 26.4 },
          closed: { row: 9, col: 15, g: 12, h: 8, f: 26.4 },
          opened: []
        },
        {
          stepIndex: 2,
          direction: 'FORWARD',
          current: { row: 9, col: 23, g: 24, h: 0, f: 24 },
          closed: { row: 9, col: 23, g: 24, h: 0, f: 24 },
          opened: []
        }
      ],
      path: [
        { row: 9, col: 4 },
        { row: 9, col: 23 }
      ],
      meetingPoint: null,
      metrics: {
        nodesExpanded: 40,
        nodesGenerated: 70,
        totalSteps: 3,
        pathLength: 24,
        pathCost: 24,
        executionTimeMs: 0.75,
        pathFound: true,
        optimalGuaranteed: false
      }
    }
  });

  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  // Single mode keeps A/B dropdowns out of the single-mode toolbar
  expect(screen.queryByRole('combobox', { name: 'Thuật toán A' })).not.toBeInTheDocument();
  expect(screen.queryByRole('combobox', { name: 'Thuật toán B' })).not.toBeInTheDocument();

  // Switch to Compare mode
  fireEvent.click(screen.getByRole('button', { name: 'So sánh song song' }));

  const gridA = screen.getByRole('grid', { name: /Lưới A 18×28/i });
  const gridB = screen.getByRole('grid', { name: /Lưới B 18×28/i });
  expect(gridA).toBeInTheDocument();
  expect(gridB).toBeInTheDocument();

  // Draw wall on Grid A -> automatically syncs to Grid B
  const cellOnA = gridA.querySelector('[data-row="2"][data-col="2"]');
  const cellOnB = gridB.querySelector('[data-row="2"][data-col="2"]');
  expect(cellOnA).not.toHaveClass('blueprint-wall-cell');
  expect(cellOnB).not.toHaveClass('blueprint-wall-cell');
  fireEvent.pointerDown(cellOnA, { button: 0 });
  fireEvent.pointerUp(window);
  expect(cellOnA).toHaveClass('blueprint-wall-cell');
  expect(cellOnB).toHaveClass('blueprint-wall-cell');

  // Independent config for B: select Weighted A* + Octile, verify weight slider appears only for B
  expect(screen.queryByRole('slider', { name: /Trọng số w Thuật toán A/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('slider', { name: /Trọng số w Thuật toán B/i })).not.toBeInTheDocument();

  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Thuật toán B' }));
  fireEvent.click(within(screen.getByRole('listbox')).getByText('Weighted A*'));
  expect(screen.getByRole('slider', { name: /Trọng số w Thuật toán B/i })).toBeInTheDocument();
  expect(screen.queryByRole('slider', { name: /Trọng số w Thuật toán A/i })).not.toBeInTheDocument();

  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Heuristic B' }));
  fireEvent.click(within(screen.getByRole('listbox')).getByText('Octile'));

  // Execute comparison via /api/pathfinding/compare
  fireEvent.click(screen.getByRole('button', { name: 'So sánh' }));
  await waitFor(() => expect(comparePathfinding).toHaveBeenCalledTimes(1));

  expect(comparePathfinding).toHaveBeenCalledWith(
    expect.objectContaining({
      rows: 18,
      cols: 28,
      algorithmA: 'ASTAR',
      heuristicA: 'MANHATTAN',
      weightA: 1.0,
      algorithmB: 'WEIGHTED_ASTAR',
      heuristicB: 'OCTILE',
      weightB: 1.8
    })
  );

  // Wait for shared TimelineDock, reset to step 0, and verify synced stepping (A has 2 steps, B has 3 steps)
  await screen.findByRole('slider', { name: 'Tua bước thuật toán' });
  fireEvent.click(screen.getByRole('button', { name: 'Về đầu' }));
  expect(screen.getByText('Bước 1 / 2')).toBeInTheDocument();
  expect(screen.getAllByText('Bước 1 / 3').length).toBeGreaterThanOrEqual(2);

  fireEvent.click(screen.getByRole('button', { name: 'Tới cuối' }));
  expect(screen.getAllByText('Bước 3 / 3').length).toBeGreaterThanOrEqual(2);
  expect(screen.getByText('Hoàn tất (2/2)')).toBeInTheDocument();

  // ComparisonCard shows all 6 metrics and highlighted percentage insights
  const compSection = screen.getByRole('region', { name: /Bảng đối chiếu hiệu năng thuật toán/i });
  expect(within(compSection).getByText('Nodes Expanded')).toBeInTheDocument();
  expect(within(compSection).getByText('Nodes Generated')).toBeInTheDocument();
  expect(within(compSection).getByText('Path Cost')).toBeInTheDocument();
  expect(within(compSection).getByText('Path Length')).toBeInTheDocument();
  expect(within(compSection).getByText('Optimal Guaranteed')).toBeInTheDocument();
  expect(within(compSection).getByText('Execution Time')).toBeInTheDocument();
  expect(
    within(compSection).getByText(/Weighted A\* \(w=1\.8\) mở ít hơn A\* 60\.0% số ô/i)
  ).toBeInTheDocument();
  expect(
    within(compSection).getByText(/đánh đổi chi phí đường đi tăng \+20\.0%/i)
  ).toBeInTheDocument();
});

test('Level 5: toggles Dark/Light theme and persists preference', async () => {
  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  fireEvent.click(screen.getByRole('button', { name: 'Chuyển sang chế độ tối' }));
  expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  expect(window.localStorage.getItem('project1-theme-mode')).toBe('dark');

  fireEvent.click(screen.getByRole('button', { name: 'Chuyển sang chế độ sáng' }));
  expect(document.documentElement.getAttribute('data-theme')).toBe('light');
});

test('Level 5: handles R/C/? keyboard shortcuts and renders path draw animation', async () => {
  solvePathfinding.mockResolvedValueOnce({
    algorithm: 'ASTAR',
    heuristic: 'MANHATTAN',
    weight: 1.0,
    steps: [
      {
        stepIndex: 0,
        direction: 'FORWARD',
        current: { row: 9, col: 4, g: 0, h: 19, f: 19 },
        closed: { row: 9, col: 4, g: 0, h: 19, f: 19 },
        opened: [{ row: 9, col: 5, g: 1, h: 18, f: 19 }]
      }
    ],
    path: [
      { row: 9, col: 4 },
      { row: 9, col: 23 }
    ],
    meetingPoint: null,
    metrics: {
      nodesExpanded: 12,
      nodesGenerated: 20,
      totalSteps: 1,
      pathLength: 20,
      pathCost: 19,
      executionTimeMs: 0.45,
      pathFound: true,
      optimalGuaranteed: true
    }
  });

  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  fireEvent.keyDown(window, { key: 'r', ctrlKey: true });
  expect(solvePathfinding).not.toHaveBeenCalled();

  fireEvent.keyDown(window, { key: 'r' });
  await waitFor(() => expect(solvePathfinding).toHaveBeenCalledTimes(1));
  expect(await screen.findByText('Tìm thấy')).toBeInTheDocument();
  expect(document.querySelector('.path-polyline-draw')).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'c' });
  expect(screen.getByText('Sẵn sàng')).toBeInTheDocument();
  expect(document.querySelector('.path-polyline-draw')).not.toBeInTheDocument();

  fireEvent.keyDown(window, { key: '?' });
  expect(screen.getByRole('dialog', { name: /Phím tắt & Thao tác nhanh/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
  await waitFor(() =>
    expect(screen.queryByRole('dialog', { name: /Phím tắt & Thao tác nhanh/i })).not.toBeInTheDocument()
  );
});

test('Level 5: exports and imports map JSON with validation inside MapBuilderPopover', async () => {
  render(<App />);
  await waitFor(() => expect(fetchPresetMaps).toHaveBeenCalledTimes(1));

  const origCreateObjectURL = URL.createObjectURL;
  const origRevokeObjectURL = URL.revokeObjectURL;
  const createUrlMock = jest.fn(() => 'blob:mock-map-url');
  const revokeUrlMock = jest.fn();
  URL.createObjectURL = createUrlMock;
  URL.revokeObjectURL = revokeUrlMock;
  const clickSpy = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

  try {
    fireEvent.click(screen.getByRole('button', { name: /Bản đồ/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Xuất JSON' }));
    expect(createUrlMock).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeUrlMock).toHaveBeenCalledWith('blob:mock-map-url');

    const fileInput = screen.getByTestId('import-map-json-input');

    const invalidFile = new File(['{bad json'], 'bad.json', { type: 'application/json' });
    Object.defineProperty(invalidFile, 'text', { value: async () => '{bad json' });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });
    expect(await screen.findByText(/Tệp JSON không hợp lệ/i)).toBeInTheDocument();

    const validPayload = JSON.stringify({
      schemaVersion: 1,
      name: 'Kịch bản JSON',
      rows: 6,
      cols: 8,
      start: { row: 1, col: 1 },
      goal: { row: 4, col: 6 },
      grid: [
        [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0]
      ]
    });
    const validFile = new File([validPayload], 'valid.json', { type: 'application/json' });
    Object.defineProperty(validFile, 'text', { value: async () => validPayload });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByText(/Đã nhập "Kịch bản JSON" \(6×8\)/i)).toBeInTheDocument();
    const importedGrid = screen.getByRole('grid', { name: /Lưới tìm đường 6×8/i, hidden: true });
    expect(importedGrid.querySelector('[data-row="1"][data-col="2"]')).toHaveClass('blueprint-wall-cell');
  } finally {
    clickSpy.mockRestore();
    URL.createObjectURL = origCreateObjectURL;
    URL.revokeObjectURL = origRevokeObjectURL;
  }
});
