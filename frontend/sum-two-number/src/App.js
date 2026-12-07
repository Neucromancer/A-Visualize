import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  CssBaseline,
  Paper,
  Stack,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import './App.css';
import {
  createLabTheme,
  DARK_TOKENS,
  LAB_TOKENS,
  LIGHT_TOKENS,
  MONO_FONT,
  SERIF_FONT
} from './theme/labTheme';
import { CELL_EMPTY, CELL_WALL, getHeuristicMeta } from './types/pathfinding';
import { comparePathfinding, fetchPresetMaps, solvePathfinding } from './api/pathfindingApi';
import {
  cloneGrid,
  createEmptyGrid,
  createStarterSetup,
  generateMaze,
  generateRandomObstacles
} from './utils/mapGenerator';
import {
  downloadMapJsonFile,
  parseMapScenarioJson,
  serializeMapScenario
} from './utils/mapSerialization';
import { buildAlgorithmTraceSnapshot } from './engine/traceEngine';
import GridBoard, { LegendStrip } from './components/GridBoard';
import AlgorithmConfigPopover from './components/AlgorithmConfigPopover';
import MapBuilderPopover from './components/MapBuilderPopover';
import TimelineDock, { SPEED_OPTIONS } from './components/TimelineDock';
import InspectorDrawer from './components/InspectorDrawer';
import CompareWorkspace from './components/CompareWorkspace';
import ShortcutsModal from './components/ShortcutsModal';

const DEFAULT_ROWS = 18;
const DEFAULT_COLS = 28;
const DEFAULT_WEIGHT = 1.8;
const THEME_STORAGE_KEY = 'project1-theme-mode';

function readStoredThemeMode() {
  try {
    return window.localStorage?.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function ThemeModeIcon({ isDark }) {
  if (isDark) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

const MVP_ALGORITHMS = [
  { id: 'ASTAR', label: 'A*', formula: 'f(n) = g(n) + h(n)' },
  { id: 'DIJKSTRA', label: 'Dijkstra', formula: 'f(n) = g(n)' },
  { id: 'GREEDY_BEST_FIRST', label: 'Greedy Best-First', formula: 'f(n) = h(n)' },
  { id: 'WEIGHTED_ASTAR', label: 'Weighted A*' },
  { id: 'BIDIRECTIONAL_ASTAR', label: 'Bidirectional A*', formula: 'max(min f_F, min f_B) ≥ μ' }
];

const COMPARE_QUICK_PAIRS = [
  { id: 'astar-dijkstra', label: 'A* vs Dijkstra', algoA: 'ASTAR', algoB: 'DIJKSTRA' },
  { id: 'astar-bidir', label: 'A* vs Bidirectional', algoA: 'ASTAR', algoB: 'BIDIRECTIONAL_ASTAR' },
  { id: 'astar-weighted', label: 'A* vs Weighted A*', algoA: 'ASTAR', algoB: 'WEIGHTED_ASTAR', weightB: DEFAULT_WEIGHT },
  { id: 'astar-greedy', label: 'A* vs Greedy', algoA: 'ASTAR', algoB: 'GREEDY_BEST_FIRST' }
];

function formatMetricNumber(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  const num = Number(val);
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function SummaryMetric({ label, value, toneColor }) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="baseline">
      <Typography
        variant="caption"
        sx={{
          fontSize: 11.5,
          fontWeight: 600,
          color: LAB_TOKENS.inkSubtle,
          textTransform: 'uppercase',
          letterSpacing: '0.04em'
        }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        className="mono-nums"
        sx={{
          fontFamily: MONO_FONT,
          fontSize: 13,
          fontWeight: 700,
          color: toneColor || LAB_TOKENS.ink
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}

function App() {
  const initialSetup = useMemo(() => createStarterSetup(DEFAULT_ROWS, DEFAULT_COLS), []);

  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const [grid, setGrid] = useState(initialSetup.grid);
  const [start, setStart] = useState(initialSetup.start);
  const [goal, setGoal] = useState(initialSetup.goal);

  const [appMode, setAppMode] = useState('SINGLE');
  const [themeMode, setThemeMode] = useState(readStoredThemeMode);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [importFeedback, setImportFeedback] = useState(null);

  const [algorithm, setAlgorithm] = useState('ASTAR');
  const [heuristic, setHeuristic] = useState('MANHATTAN');
  const [directionMode, setDirectionMode] = useState('FOUR_WAY');
  const [preventCornerCutting, setPreventCornerCutting] = useState(true);
  const [weight, setWeight] = useState(DEFAULT_WEIGHT);
  const [heuristicHint, setHeuristicHint] = useState('');

  const [compareConfigA, setCompareConfigA] = useState({
    algorithm: 'ASTAR',
    heuristic: 'MANHATTAN',
    weight: DEFAULT_WEIGHT
  });
  const [compareConfigB, setCompareConfigB] = useState({
    algorithm: 'DIJKSTRA',
    heuristic: 'MANHATTAN',
    weight: DEFAULT_WEIGHT
  });

  const [drawTool, setDrawTool] = useState('WALL');

  const [presets, setPresets] = useState([]);
  const [presetsLoading, setPresetsLoading] = useState(false);
  const [presetsError, setPresetsError] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState('');

  const [configAnchorEl, setConfigAnchorEl] = useState(null);
  const [mapAnchorEl, setMapAnchorEl] = useState(null);

  const [solveResult, setSolveResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const [compareResult, setCompareResult] = useState(null);
  const [compareStep, setCompareStep] = useState(0);
  const [isCompareAnimating, setIsCompareAnimating] = useState(false);

  const [speedId, setSpeedId] = useState('1x');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [showCellF, setShowCellF] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [hoveredCoord, setHoveredCoord] = useState(null);
  const [pinnedCoord, setPinnedCoord] = useState(null);

  const [canvasBounds, setCanvasBounds] = useState({ width: 840, height: 520 });
  const [dragMode, setDragMode] = useState(null);

  const canvasAreaRef = useRef(null);
  const dragModeRef = useRef(null);
  const requestIdRef = useRef(0);
  const runShortcutRef = useRef(null);
  const clearShortcutRef = useRef(null);

  const activeTheme = useMemo(() => createLabTheme(themeMode), [themeMode]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', themeMode);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', themeMode === 'dark' ? DARK_TOKENS.bg : LIGHT_TOKENS.bg);
      }
    }
    try {
      window.localStorage?.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [themeMode]);

  const liveFormula = useMemo(() => {
    if (algorithm === 'WEIGHTED_ASTAR') {
      return `f(n) = g(n) + ${Number(weight).toFixed(1)}·h(n)`;
    }
    const found = MVP_ALGORITHMS.find((a) => a.id === algorithm);
    return found?.formula || 'f(n) = g(n) + h(n)';
  }, [algorithm, weight]);

  const activePreset = useMemo(
    () => presets.find((p) => p.id === selectedPresetId) || null,
    [presets, selectedPresetId]
  );

  const hasInadmissibleWarning =
    directionMode === 'EIGHT_WAY' &&
    algorithm !== 'DIJKSTRA' &&
    heuristic === 'MANHATTAN';

  const loadPresets = useCallback(async () => {
    setPresetsLoading(true);
    setPresetsError('');
    try {
      const data = await fetchPresetMaps();
      setPresets(Array.isArray(data) ? data : []);
    } catch (err) {
      setPresetsError(
        err?.message || 'Chưa tải được bản đồ mẫu. Hãy kiểm tra Backend cổng 8080.'
      );
    } finally {
      setPresetsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPresets();
  }, [loadPresets]);

  useEffect(() => {
    const el = canvasAreaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setCanvasBounds({ width: rect.width, height: rect.height });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [appMode]);

  const stopDrag = useCallback(() => {
    dragModeRef.current = null;
    setDragMode(null);
  }, []);

  useEffect(() => {
    window.addEventListener('pointerup', stopDrag);
    return () => window.removeEventListener('pointerup', stopDrag);
  }, [stopDrag]);

  const invalidateTrace = useCallback(() => {
    requestIdRef.current += 1;
    setIsAnimating(false);
    setIsCompareAnimating(false);
    setIsLoading(false);
    setSolveResult(null);
    setCurrentStep(0);
    setCompareResult(null);
    setCompareStep(0);
  }, []);

  // Playback timer controlled by speedId (0.05x .. 4x)
  useEffect(() => {
    const stepsLen = solveResult?.steps?.length || 0;
    if (!isAnimating || stepsLen <= 1) {
      return undefined;
    }

    const speedObj =
      SPEED_OPTIONS.find((s) => s.id === speedId) ||
      SPEED_OPTIONS.find((s) => s.id === '1x') ||
      SPEED_OPTIONS[0];
    const timer = setInterval(() => {
      setCurrentStep((prev) => {
        const next = prev + speedObj.stride;
        if (next >= stepsLen - 1) {
          setIsAnimating(false);
          return stepsLen - 1;
        }
        return next;
      });
    }, speedObj.ms);

    return () => clearInterval(timer);
  }, [isAnimating, solveResult, speedId]);

  const compareTotalSteps = useMemo(() => {
    if (!compareResult) return 0;
    return Math.max(
      compareResult.first?.steps?.length || 0,
      compareResult.second?.steps?.length || 0
    );
  }, [compareResult]);

  // Synchronized Compare playback timer
  useEffect(() => {
    if (!isCompareAnimating || compareTotalSteps <= 1) {
      return undefined;
    }

    const speedObj =
      SPEED_OPTIONS.find((s) => s.id === speedId) ||
      SPEED_OPTIONS.find((s) => s.id === '1x') ||
      SPEED_OPTIONS[0];
    const timer = setInterval(() => {
      setCompareStep((prev) => {
        const next = prev + speedObj.stride;
        if (next >= compareTotalSteps - 1) {
          setIsCompareAnimating(false);
          return compareTotalSteps - 1;
        }
        return next;
      });
    }, speedObj.ms);

    return () => clearInterval(timer);
  }, [isCompareAnimating, compareTotalSteps, speedId]);

  const paintWallCell = useCallback(
    (row, col, toolMode) => {
      if (
        (row === start.row && col === start.col) ||
        (row === goal.row && col === goal.col)
      ) {
        return;
      }
      const nextValue = toolMode === 'ERASE' ? CELL_EMPTY : CELL_WALL;
      setGrid((prev) => {
        if (prev[row]?.[col] === nextValue) {
          return prev;
        }
        const copy = prev.map((r) => [...r]);
        copy[row][col] = nextValue;
        return copy;
      });
    },
    [start.row, start.col, goal.row, goal.col]
  );

  const handleCellPointerDown = useCallback(
    (row, col, event) => {
      event.preventDefault();

      if (drawTool === 'INSPECT' || event.altKey) {
        setPinnedCoord((prev) =>
          prev && prev.row === row && prev.col === col ? null : { row, col }
        );
        setInspectorOpen(true);
        return;
      }

      invalidateTrace();
      setError('');

      if (row === start.row && col === start.col) {
        dragModeRef.current = 'START';
        setDragMode('START');
        return;
      }
      if (row === goal.row && col === goal.col) {
        dragModeRef.current = 'GOAL';
        setDragMode('GOAL');
        return;
      }

      const mode = event.button === 2 || drawTool === 'ERASE' ? 'ERASE' : 'WALL';
      dragModeRef.current = mode;
      setDragMode(mode);
      setSelectedPresetId('');
      paintWallCell(row, col, mode);
    },
    [start.row, start.col, goal.row, goal.col, drawTool, invalidateTrace, paintWallCell]
  );

  const handleCellPointerEnter = useCallback(
    (row, col) => {
      const mode = dragModeRef.current;
      if (!mode) return;

      if (mode === 'START') {
        if (grid[row]?.[col] === CELL_WALL || (row === goal.row && col === goal.col)) {
          return;
        }
        setStart({ row, col });
        return;
      }

      if (mode === 'GOAL') {
        if (grid[row]?.[col] === CELL_WALL || (row === start.row && col === start.col)) {
          return;
        }
        setGoal({ row, col });
        return;
      }

      paintWallCell(row, col, mode);
    },
    [grid, start.row, start.col, goal.row, goal.col, paintWallCell]
  );

  const handleCellHover = useCallback((row, col) => {
    setHoveredCoord({ row, col });
  }, []);

  const handleGridPointerLeave = useCallback(() => {
    setHoveredCoord(null);
  }, []);

  const handleSelectAlgorithm = (nextAlgo) => {
    if (nextAlgo === algorithm) return;
    invalidateTrace();
    setError('');
    setAlgorithm(nextAlgo);
  };

  const handleChangeDirectionMode = (nextMode) => {
    if (!nextMode || nextMode === directionMode) return;
    invalidateTrace();
    setError('');
    setDirectionMode(nextMode);

    const suggestHeuristic = (current) => {
      if (nextMode === 'EIGHT_WAY' && current === 'MANHATTAN') return 'OCTILE';
      if (nextMode === 'FOUR_WAY' && (current === 'OCTILE' || current === 'CHEBYSHEV')) {
        return 'MANHATTAN';
      }
      return current;
    };

    const nextSingleHeuristic = suggestHeuristic(heuristic);
    if (nextSingleHeuristic !== heuristic) {
      setHeuristic(nextSingleHeuristic);
      setHeuristicHint(
        nextMode === 'EIGHT_WAY'
          ? 'Đã gợi ý chuyển sang Octile cho di chuyển 8 hướng.'
          : 'Đã gợi ý chuyển sang Manhattan cho di chuyển 4 hướng.'
      );
    } else {
      setHeuristicHint('');
    }

    setCompareConfigA((prev) => ({
      ...prev,
      heuristic: suggestHeuristic(prev.heuristic)
    }));
    setCompareConfigB((prev) => ({
      ...prev,
      heuristic: suggestHeuristic(prev.heuristic)
    }));
  };

  const handleChangeAppMode = (_, nextMode) => {
    if (!nextMode || nextMode === appMode) return;
    requestIdRef.current += 1;
    setIsAnimating(false);
    setIsCompareAnimating(false);
    setIsLoading(false);
    setConfigAnchorEl(null);
    setMapAnchorEl(null);
    setError('');
    if (nextMode === 'COMPARE' && drawTool === 'INSPECT') {
      setDrawTool('WALL');
    }
    setAppMode(nextMode);
  };

  const handleUpdateCompareConfigA = useCallback(
    (patch) => {
      invalidateTrace();
      setError('');
      setCompareConfigA((prev) => ({ ...prev, ...patch }));
    },
    [invalidateTrace]
  );

  const handleUpdateCompareConfigB = useCallback(
    (patch) => {
      invalidateTrace();
      setError('');
      setCompareConfigB((prev) => ({ ...prev, ...patch }));
    },
    [invalidateTrace]
  );

  const handleSelectQuickComparePair = (pair) => {
    invalidateTrace();
    setError('');
    const defaultHeuristic = directionMode === 'EIGHT_WAY' ? 'OCTILE' : 'MANHATTAN';
    setCompareConfigA((prev) => ({
      ...prev,
      algorithm: pair.algoA,
      heuristic: defaultHeuristic
    }));
    setCompareConfigB((prev) => ({
      ...prev,
      algorithm: pair.algoB,
      heuristic: defaultHeuristic,
      weight: pair.weightB ?? prev.weight
    }));
  };

  const handleChangeHeuristic = (nextHeuristic) => {
    if (nextHeuristic === heuristic) return;
    invalidateTrace();
    setError('');
    setHeuristic(nextHeuristic);
    setHeuristicHint('');
  };

  const handleChangePreventCornerCutting = (checked) => {
    invalidateTrace();
    setError('');
    setPreventCornerCutting(checked);
  };

  const handleChangeWeight = (nextWeight) => {
    invalidateTrace();
    setError('');
    setWeight(nextWeight);
  };

  const handleChangeMapSize = (nextRows, nextCols) => {
    invalidateTrace();
    setError('');
    setSelectedPresetId('');
    setPinnedCoord(null);
    setHoveredCoord(null);
    const setup = createStarterSetup(nextRows, nextCols);
    setRows(nextRows);
    setCols(nextCols);
    setGrid(setup.grid);
    setStart(setup.start);
    setGoal(setup.goal);
  };

  const handleSelectPreset = (preset) => {
    invalidateTrace();
    setError('');
    setPinnedCoord(null);
    setHoveredCoord(null);
    setRows(preset.rows);
    setCols(preset.cols);
    setGrid(cloneGrid(preset.grid));
    setStart({ ...preset.start });
    setGoal({ ...preset.goal });
    setSelectedPresetId(preset.id);
    setMapAnchorEl(null);
  };

  const handleGenerateMaze = () => {
    invalidateTrace();
    setError('');
    setSelectedPresetId('');
    setGrid(generateMaze(rows, cols, start, goal));
    setMapAnchorEl(null);
  };

  const handleGenerateRandom = () => {
    invalidateTrace();
    setError('');
    setSelectedPresetId('');
    setGrid(generateRandomObstacles(rows, cols, start, goal, 0.28));
    setMapAnchorEl(null);
  };

  const handleClearPath = () => {
    invalidateTrace();
    setError('');
  };

  const handleExportMapJson = () => {
    const scenario = serializeMapScenario({
      name: activePreset?.name || `Bản đồ ${rows}×${cols}`,
      rows,
      cols,
      grid,
      start,
      goal,
      directionMode,
      preventCornerCutting
    });
    downloadMapJsonFile(scenario);
    setImportFeedback({
      type: 'success',
      message: `Đã xuất bản đồ ${rows}×${cols} ra tệp JSON.`
    });
  };

  const handleImportMapJson = (rawText) => {
    const parsed = parseMapScenarioJson(rawText);
    if (!parsed.ok) {
      setImportFeedback({ type: 'error', message: parsed.error });
      return;
    }

    const { scenario } = parsed;
    invalidateTrace();
    setError('');
    setSelectedPresetId('');
    setPinnedCoord(null);
    setHoveredCoord(null);
    setRows(scenario.rows);
    setCols(scenario.cols);
    setGrid(scenario.grid);
    setStart(scenario.start);
    setGoal(scenario.goal);

    if (scenario.directionMode) {
      setDirectionMode(scenario.directionMode);
      if (scenario.directionMode === 'EIGHT_WAY' && heuristic === 'MANHATTAN') {
        setHeuristic('OCTILE');
      }
    }
    if (typeof scenario.preventCornerCutting === 'boolean') {
      setPreventCornerCutting(scenario.preventCornerCutting);
    }

    setImportFeedback({
      type: 'success',
      message: `Đã nhập "${scenario.name}" (${scenario.rows}×${scenario.cols}).`
    });
  };

  const handleClearWalls = () => {
    invalidateTrace();
    setError('');
    setSelectedPresetId('');
    setGrid(createEmptyGrid(rows, cols));
  };

  const handleReset = () => {
    invalidateTrace();
    setError('');
    setSelectedPresetId('');
    setPinnedCoord(null);
    setHoveredCoord(null);
    const setup = createStarterSetup(rows, cols);
    setGrid(setup.grid);
    setStart(setup.start);
    setGoal(setup.goal);
  };

  const totalSteps = solveResult?.steps?.length || 0;

  const handleTogglePlay = useCallback(() => {
    if (totalSteps <= 1) return;
    if (isAnimating) {
      setIsAnimating(false);
      return;
    }
    if (currentStep >= totalSteps - 1) {
      setCurrentStep(0);
    }
    setIsAnimating(true);
  }, [totalSteps, isAnimating, currentStep]);

  const handleStepChange = useCallback(
    (nextStep) => {
      setIsAnimating(false);
      const clamped = Math.max(0, Math.min(nextStep, Math.max(0, totalSteps - 1)));
      setCurrentStep(clamped);
    },
    [totalSteps]
  );

  const handleRunOrStop = async () => {
    if (isAnimating) {
      setIsAnimating(false);
      return;
    }
    if (isLoading) {
      return;
    }

    const reqId = ++requestIdRef.current;
    setError('');
    setIsLoading(true);
    setIsAnimating(false);
    setSolveResult(null);
    setCurrentStep(0);

    try {
      const data = await solvePathfinding({
        rows,
        cols,
        grid,
        start,
        goal,
        algorithm,
        heuristic,
        directionMode,
        weight: algorithm === 'WEIGHTED_ASTAR' ? weight : 1.0,
        preventCornerCutting
      });

      if (reqId !== requestIdRef.current) {
        return;
      }

      const stepsCount = data?.steps?.length || 0;
      setSolveResult(data);
      setCurrentStep(0);
      setIsLoading(false);

      if (stepsCount > 1) {
        setIsAnimating(true);
      } else {
        setIsAnimating(false);
      }
    } catch (err) {
      if (reqId !== requestIdRef.current) {
        return;
      }
      setIsLoading(false);
      setIsAnimating(false);
      setError(
        err?.message ||
          'Không kết nối được Backend Spring Boot. Hãy kiểm tra máy chủ ở cổng 8080.'
      );
    }
  };

  const handleToggleComparePlay = useCallback(() => {
    if (compareTotalSteps <= 1) return;
    if (isCompareAnimating) {
      setIsCompareAnimating(false);
      return;
    }
    if (compareStep >= compareTotalSteps - 1) {
      setCompareStep(0);
    }
    setIsCompareAnimating(true);
  }, [compareTotalSteps, isCompareAnimating, compareStep]);

  const handleCompareStepChange = useCallback(
    (nextStep) => {
      setIsCompareAnimating(false);
      const clamped = Math.max(0, Math.min(nextStep, Math.max(0, compareTotalSteps - 1)));
      setCompareStep(clamped);
    },
    [compareTotalSteps]
  );

  const handleRunOrStopCompare = async () => {
    if (isCompareAnimating) {
      setIsCompareAnimating(false);
      return;
    }
    if (isLoading) {
      return;
    }

    const reqId = ++requestIdRef.current;
    setError('');
    setIsLoading(true);
    setIsCompareAnimating(false);
    setCompareResult(null);
    setCompareStep(0);

    try {
      const data = await comparePathfinding({
        rows,
        cols,
        grid,
        start,
        goal,
        directionMode,
        preventCornerCutting,
        algorithmA: compareConfigA.algorithm,
        heuristicA: compareConfigA.heuristic,
        weightA: compareConfigA.algorithm === 'WEIGHTED_ASTAR' ? compareConfigA.weight : 1.0,
        algorithmB: compareConfigB.algorithm,
        heuristicB: compareConfigB.heuristic,
        weightB: compareConfigB.algorithm === 'WEIGHTED_ASTAR' ? compareConfigB.weight : 1.0
      });

      if (reqId !== requestIdRef.current) {
        return;
      }

      const maxLen = Math.max(
        data?.first?.steps?.length || 0,
        data?.second?.steps?.length || 0
      );
      setCompareResult(data);
      setCompareStep(0);
      setIsLoading(false);

      if (maxLen > 1) {
        setIsCompareAnimating(true);
      } else {
        setIsCompareAnimating(false);
      }
    } catch (err) {
      if (reqId !== requestIdRef.current) {
        return;
      }
      setIsLoading(false);
      setIsCompareAnimating(false);
      setError(
        err?.message ||
          'Không kết nối được Backend Spring Boot. Hãy kiểm tra máy chủ ở cổng 8080.'
      );
    }
  };

  const snapshot = useMemo(
    () => buildAlgorithmTraceSnapshot(solveResult, currentStep),
    [solveResult, currentStep]
  );

  const metrics = solveResult?.metrics || null;
  const isFinished =
    Boolean(solveResult) && !isAnimating && (totalSteps === 0 || currentStep >= totalSteps - 1);

  let statusText = 'Sẵn sàng';
  let statusColor = LAB_TOKENS.inkMuted;
  if (isLoading) {
    statusText = 'Đang chạy...';
    statusColor = LAB_TOKENS.accentDark;
  } else if (error) {
    statusText = 'Lỗi kết nối';
    statusColor = LAB_TOKENS.backward;
  } else if (isAnimating) {
    statusText = 'Đang mô phỏng...';
    statusColor = LAB_TOKENS.accentDark;
  } else if (metrics) {
    if (metrics.pathFound) {
      statusText = 'Tìm thấy';
      statusColor = LAB_TOKENS.start;
    } else {
      statusText = 'Không có đường';
      statusColor = LAB_TOKENS.backward;
    }
  }

  const showMetricsValues = Boolean(metrics) && (isFinished || !isAnimating);
  const heuristicLabel = algorithm === 'DIJKSTRA' ? 'h = 0' : getHeuristicMeta(heuristic).label;
  const directionLabel = directionMode === 'EIGHT_WAY' ? '8 hướng' : '4 hướng';
  const isCompareMode = appMode === 'COMPARE';
  const activeRunAnimating = isCompareMode ? isCompareAnimating : isAnimating;

  runShortcutRef.current = isCompareMode ? handleRunOrStopCompare : handleRunOrStop;
  clearShortcutRef.current = handleClearPath;

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      const target = e.target;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable ||
        target?.closest?.('[role="listbox"]')
      ) {
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      if (shortcutsOpen) {
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        runShortcutRef.current?.();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        clearShortcutRef.current?.();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [shortcutsOpen]);

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          height: isCompareMode ? 'auto' : { md: '100vh' },
          display: 'flex',
          flexDirection: 'column',
          bgcolor: LAB_TOKENS.bg,
          color: LAB_TOKENS.ink,
          overflow: isCompareMode ? 'visible' : { md: 'hidden' }
        }}
      >
        {/* Tier 1: Minimal Monograph Top Bar */}
        <Box
          component="header"
          sx={{
            bgcolor: LAB_TOKENS.surface,
            borderBottom: `1px solid ${LAB_TOKENS.border}`,
            px: { xs: 1.5, md: 2.5 },
            py: 1,
            flexShrink: 0
          }}
        >
          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={1.25}
            alignItems={{ lg: 'center' }}
            justifyContent="space-between"
          >
            {/* App title + Single/Compare Mode Switch + live formula badge */}
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography
                variant="h6"
                component="h1"
                sx={{
                  fontFamily: SERIF_FONT,
                  fontWeight: 700,
                  fontSize: { xs: 18, md: 20 },
                  letterSpacing: '-0.02em',
                  color: LAB_TOKENS.ink,
                  lineHeight: 1.2
                }}
              >
                Minh họa Thuật toán A*
              </Typography>

              <ToggleButtonGroup
                size="small"
                exclusive
                value={appMode}
                onChange={handleChangeAppMode}
                aria-label="Chế độ hiển thị"
              >
                <ToggleButton value="SINGLE" sx={{ px: 1.15, py: 0.3, fontSize: 12 }}>
                  Chế độ đơn
                </ToggleButton>
                <ToggleButton value="COMPARE" sx={{ px: 1.15, py: 0.3, fontSize: 12 }}>
                  So sánh song song
                </ToggleButton>
              </ToggleButtonGroup>

              {!isCompareMode && (
                <Typography
                  variant="caption"
                  className="mono-nums"
                  sx={{
                    fontFamily: MONO_FONT,
                    fontSize: 11.5,
                    color: LAB_TOKENS.accentDark,
                    bgcolor: LAB_TOKENS.surfaceSubtle,
                    border: `1px solid ${LAB_TOKENS.border}`,
                    px: 0.9,
                    py: 0.2,
                    borderRadius: '3px'
                  }}
                >
                  {liveFormula}
                </Typography>
              )}
            </Stack>

            {/* Center: 5 single algorithms OR 4 quick comparison pairs */}
            {!isCompareMode ? (
              <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                {MVP_ALGORITHMS.map((algo) => {
                  const selected = algorithm === algo.id;
                  return (
                    <Button
                      key={algo.id}
                      size="small"
                      variant={selected ? 'contained' : 'outlined'}
                      onClick={() => handleSelectAlgorithm(algo.id)}
                      sx={{
                        px: 1.25,
                        py: 0.45,
                        fontSize: 12.5,
                        fontWeight: 600,
                        borderColor: selected ? LAB_TOKENS.ink : LAB_TOKENS.border,
                        bgcolor: selected ? LAB_TOKENS.ink : LAB_TOKENS.surface,
                        color: selected ? LAB_TOKENS.surface : LAB_TOKENS.ink,
                        '&:hover': {
                          bgcolor: selected ? LAB_TOKENS.inkHover : LAB_TOKENS.surfaceSubtle,
                          borderColor: selected ? LAB_TOKENS.ink : LAB_TOKENS.borderStrong
                        }
                      }}
                    >
                      {algo.label}
                    </Button>
                  );
                })}
              </Stack>
            ) : (
              <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                {COMPARE_QUICK_PAIRS.map((pair) => {
                  const selected =
                    compareConfigA.algorithm === pair.algoA &&
                    compareConfigB.algorithm === pair.algoB;
                  return (
                    <Button
                      key={pair.id}
                      size="small"
                      variant={selected ? 'contained' : 'outlined'}
                      onClick={() => handleSelectQuickComparePair(pair)}
                      sx={{
                        px: 1.15,
                        py: 0.45,
                        fontSize: 12,
                        fontWeight: 600,
                        borderColor: selected ? LAB_TOKENS.ink : LAB_TOKENS.border,
                        bgcolor: selected ? LAB_TOKENS.ink : LAB_TOKENS.surface,
                        color: selected ? LAB_TOKENS.surface : LAB_TOKENS.ink,
                        '&:hover': {
                          bgcolor: selected ? LAB_TOKENS.inkHover : LAB_TOKENS.surfaceSubtle,
                          borderColor: selected ? LAB_TOKENS.ink : LAB_TOKENS.borderStrong
                        }
                      }}
                    >
                      {pair.label}
                    </Button>
                  );
                })}
              </Stack>
            )}

            {/* Primary Run / Compare / Stop + Reset */}
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                variant="contained"
                size="small"
                color="primary"
                disabled={isLoading}
                onClick={isCompareMode ? handleRunOrStopCompare : handleRunOrStop}
                startIcon={
                  isLoading ? <CircularProgress size={14} color="inherit" /> : undefined
                }
                sx={{
                  minWidth: 108,
                  px: 2,
                  py: 0.6,
                  fontSize: 13,
                  bgcolor: activeRunAnimating ? LAB_TOKENS.backward : LAB_TOKENS.accent,
                  '&:hover': {
                    bgcolor: activeRunAnimating ? LAB_TOKENS.backwardBorder : LAB_TOKENS.accentHover
                  }
                }}
              >
                {isLoading
                  ? 'Đang chạy...'
                  : activeRunAnimating
                    ? 'Dừng'
                    : isCompareMode
                      ? 'So sánh'
                      : 'Chạy'}
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={handleReset}
                sx={{
                  px: 1.5,
                  py: 0.6,
                  fontSize: 13,
                  borderColor: LAB_TOKENS.borderStrong,
                  color: LAB_TOKENS.ink,
                  bgcolor: LAB_TOKENS.surface,
                  '&:hover': {
                    bgcolor: LAB_TOKENS.surfaceSubtle,
                    borderColor: LAB_TOKENS.ink
                  }
                }}
              >
                Đặt lại
              </Button>

              <Button
                variant="outlined"
                size="small"
                aria-label={themeMode === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
                title={themeMode === 'dark' ? 'Chế độ sáng (Light)' : 'Chế độ tối (Dark)'}
                onClick={() => setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                startIcon={<ThemeModeIcon isDark={themeMode === 'dark'} />}
                sx={{
                  minWidth: 0,
                  px: 1.1,
                  py: 0.6,
                  fontSize: 12,
                  borderColor: LAB_TOKENS.borderStrong,
                  color: LAB_TOKENS.ink,
                  bgcolor: LAB_TOKENS.surface,
                  '&:hover': {
                    bgcolor: LAB_TOKENS.surfaceSubtle,
                    borderColor: LAB_TOKENS.ink
                  }
                }}
              >
                {themeMode === 'dark' ? 'Sáng' : 'Tối'}
              </Button>

              <Button
                variant="outlined"
                size="small"
                aria-label="Mở hướng dẫn phím tắt"
                title="Phím tắt (?)"
                onClick={() => setShortcutsOpen(true)}
                sx={{
                  minWidth: 0,
                  px: 1.05,
                  py: 0.6,
                  fontSize: 12,
                  fontFamily: MONO_FONT,
                  borderColor: LAB_TOKENS.borderStrong,
                  color: LAB_TOKENS.ink,
                  bgcolor: LAB_TOKENS.surface,
                  '&:hover': {
                    bgcolor: LAB_TOKENS.surfaceSubtle,
                    borderColor: LAB_TOKENS.ink
                  }
                }}
              >
                ?
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* Tier 2 & 3: Single Mode OR Compare Mode */}
        <Box
          component="main"
          sx={{
            flex: 1,
            minHeight: 0,
            p: { xs: 1.25, md: 2 },
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {isCompareMode ? (
            <CompareWorkspace
              rows={rows}
              cols={cols}
              grid={grid}
              start={start}
              goal={goal}
              drawTool={drawTool}
              onChangeDrawTool={setDrawTool}
              dragMode={dragMode}
              onCellPointerDown={handleCellPointerDown}
              onCellPointerEnter={handleCellPointerEnter}
              onGridPointerUp={stopDrag}
              hoveredCoord={hoveredCoord}
              onCellHover={handleCellHover}
              onGridPointerLeave={handleGridPointerLeave}
              onClearPath={handleClearPath}
              onClearWalls={handleClearWalls}
              activePreset={activePreset}
              mapAnchorEl={mapAnchorEl}
              onOpenMapPopover={(e) => setMapAnchorEl(e.currentTarget)}
              directionMode={directionMode}
              onChangeDirectionMode={handleChangeDirectionMode}
              preventCornerCutting={preventCornerCutting}
              onChangePreventCornerCutting={handleChangePreventCornerCutting}
              showCellF={showCellF}
              onToggleShowCellF={() => setShowCellF((prev) => !prev)}
              configA={compareConfigA}
              onChangeConfigA={handleUpdateCompareConfigA}
              configB={compareConfigB}
              onChangeConfigB={handleUpdateCompareConfigB}
              compareResult={compareResult}
              currentStep={compareStep}
              totalSteps={compareTotalSteps}
              isAnimating={isCompareAnimating}
              speedId={speedId}
              onTogglePlay={handleToggleComparePlay}
              onStepChange={handleCompareStepChange}
              onChangeSpeed={setSpeedId}
              error={error}
              onClearError={() => setError('')}
            />
          ) : (
            <Paper
              sx={{
                flex: 1,
                minHeight: { xs: 440, md: 0 },
                display: 'flex',
                flexDirection: 'column',
                border: `1px solid ${LAB_TOKENS.border}`,
                bgcolor: LAB_TOKENS.surface,
                overflow: 'hidden'
              }}
            >
            {/* Slim Map Toolbar & Inline Legend */}
            <Box
              sx={{
                px: { xs: 1.25, md: 2 },
                py: 0.9,
                bgcolor: LAB_TOKENS.surfaceSubtle,
                borderBottom: `1px solid ${LAB_TOKENS.border}`,
                flexShrink: 0
              }}
            >
              <Stack
                direction={{ xs: 'column', xl: 'row' }}
                spacing={1.25}
                alignItems={{ xl: 'center' }}
                justifyContent="space-between"
              >
                <Stack direction="row" spacing={0.85} alignItems="center" flexWrap="wrap" useFlexGap>
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={drawTool}
                    onChange={(_, val) => {
                      if (val) setDrawTool(val);
                    }}
                    aria-label="Công cụ vẽ bản đồ"
                  >
                    <ToggleButton value="WALL" sx={{ px: 1.25, py: 0.35, fontSize: 12.5 }}>
                      Vẽ tường
                    </ToggleButton>
                    <ToggleButton value="ERASE" sx={{ px: 1.25, py: 0.35, fontSize: 12.5 }}>
                      Tẩy
                    </ToggleButton>
                    <ToggleButton value="INSPECT" sx={{ px: 1.25, py: 0.35, fontSize: 12.5 }}>
                      Soi ô
                    </ToggleButton>
                  </ToggleButtonGroup>

                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleClearPath}
                    sx={{
                      px: 1.2,
                      py: 0.35,
                      fontSize: 12.5,
                      borderColor: LAB_TOKENS.border,
                      color: LAB_TOKENS.ink,
                      bgcolor: LAB_TOKENS.surface,
                      '&:hover': {
                        bgcolor: LAB_TOKENS.surfaceMuted,
                        borderColor: LAB_TOKENS.borderStrong
                      }
                    }}
                  >
                    Xóa vết chạy
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleClearWalls}
                    sx={{
                      px: 1.2,
                      py: 0.35,
                      fontSize: 12.5,
                      borderColor: LAB_TOKENS.border,
                      color: LAB_TOKENS.ink,
                      bgcolor: LAB_TOKENS.surface,
                      '&:hover': {
                        bgcolor: LAB_TOKENS.surfaceMuted,
                        borderColor: LAB_TOKENS.borderStrong
                      }
                    }}
                  >
                    Xóa tường
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    aria-haspopup="true"
                    aria-expanded={Boolean(mapAnchorEl)}
                    onClick={(e) => setMapAnchorEl(e.currentTarget)}
                    sx={{
                      px: 1.2,
                      py: 0.35,
                      fontSize: 12.5,
                      borderColor: mapAnchorEl ? LAB_TOKENS.accent : LAB_TOKENS.borderStrong,
                      color: mapAnchorEl ? LAB_TOKENS.accentDark : LAB_TOKENS.ink,
                      bgcolor: mapAnchorEl ? LAB_TOKENS.accentSoft : LAB_TOKENS.surface,
                      '&:hover': {
                        bgcolor: LAB_TOKENS.surfaceMuted,
                        borderColor: LAB_TOKENS.ink
                      }
                    }}
                  >
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <span>Bản đồ</span>
                      {activePreset && (
                        <Box
                          component="span"
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            bgcolor: LAB_TOKENS.accent
                          }}
                        />
                      )}
                    </Stack>
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    aria-haspopup="true"
                    aria-expanded={Boolean(configAnchorEl)}
                    onClick={(e) => setConfigAnchorEl(e.currentTarget)}
                    sx={{
                      px: 1.2,
                      py: 0.35,
                      fontSize: 12.5,
                      borderColor: configAnchorEl
                        ? LAB_TOKENS.accent
                        : hasInadmissibleWarning
                          ? LAB_TOKENS.overlap
                          : LAB_TOKENS.borderStrong,
                      color: configAnchorEl ? LAB_TOKENS.accentDark : LAB_TOKENS.ink,
                      bgcolor: configAnchorEl ? LAB_TOKENS.accentSoft : LAB_TOKENS.surface,
                      '&:hover': {
                        bgcolor: LAB_TOKENS.surfaceMuted,
                        borderColor: LAB_TOKENS.ink
                      }
                    }}
                  >
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <span>Cấu hình</span>
                      {algorithm === 'WEIGHTED_ASTAR' && (
                        <Typography
                          component="span"
                          className="mono-nums"
                          sx={{
                            fontFamily: MONO_FONT,
                            fontSize: 11,
                            color: LAB_TOKENS.accentDark
                          }}
                        >
                          w={Number(weight).toFixed(1)}
                        </Typography>
                      )}
                      {hasInadmissibleWarning && (
                        <Box
                          component="span"
                          title="Manhattan không admissible với 8 hướng"
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            bgcolor: LAB_TOKENS.overlap
                          }}
                        />
                      )}
                    </Stack>
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    aria-pressed={showCellF}
                    title="Hiện giá trị f trên ô (khi ô đủ lớn ≥ 22px)"
                    onClick={() => setShowCellF((prev) => !prev)}
                    sx={{
                      px: 1.2,
                      py: 0.35,
                      fontSize: 12.5,
                      borderColor: showCellF ? LAB_TOKENS.accent : LAB_TOKENS.borderStrong,
                      color: showCellF ? LAB_TOKENS.accentDark : LAB_TOKENS.ink,
                      bgcolor: showCellF ? LAB_TOKENS.accentSoft : LAB_TOKENS.surface,
                      '&:hover': {
                        bgcolor: LAB_TOKENS.surfaceMuted,
                        borderColor: LAB_TOKENS.ink
                      }
                    }}
                  >
                    Hiện f
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    aria-pressed={inspectorOpen}
                    onClick={() => setInspectorOpen((prev) => !prev)}
                    sx={{
                      px: 1.2,
                      py: 0.35,
                      fontSize: 12.5,
                      borderColor: inspectorOpen ? LAB_TOKENS.accent : LAB_TOKENS.borderStrong,
                      color: inspectorOpen ? LAB_TOKENS.accentDark : LAB_TOKENS.ink,
                      bgcolor: inspectorOpen ? LAB_TOKENS.accentSoft : LAB_TOKENS.surface,
                      '&:hover': {
                        bgcolor: LAB_TOKENS.surfaceMuted,
                        borderColor: LAB_TOKENS.ink
                      }
                    }}
                  >
                    Soi thuật toán
                  </Button>
                </Stack>

                <LegendStrip isBidirectional={algorithm === 'BIDIRECTIONAL_ASTAR'} />
              </Stack>
            </Box>

            {/* Clear Backend / Network Error Banner */}
            {error && (
              <Alert
                severity="error"
                onClose={() => setError('')}
                sx={{
                  borderRadius: 0,
                  borderBottom: `1px solid ${LAB_TOKENS.backwardOpenBorder}`,
                  bgcolor: LAB_TOKENS.backwardOpen,
                  color: LAB_TOKENS.backwardBorder,
                  py: 0.35,
                  flexShrink: 0,
                  '& .MuiAlert-icon': { color: LAB_TOKENS.backward }
                }}
              >
                {error}
              </Alert>
            )}

            {/* Middle Split: Grid + Timeline Dock (left) & Collapsible Inspector Drawer (right) */}
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' }
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  minHeight: 0,
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                {/* Centered Auto-Scaling Grid Canvas */}
                <Box
                  ref={canvasAreaRef}
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 1.5,
                    bgcolor: LAB_TOKENS.surface,
                    overflow: 'auto'
                  }}
                >
                  <GridBoard
                    grid={grid}
                    start={start}
                    goal={goal}
                    snapshot={snapshot}
                    path={solveResult?.path}
                    bounds={canvasBounds}
                    showCellF={showCellF}
                    inspectedCoord={hoveredCoord}
                    pinnedCoord={pinnedCoord}
                    showNextTop={inspectorOpen}
                    drawTool={drawTool}
                    isDraggingEndpoint={dragMode === 'START' || dragMode === 'GOAL'}
                    onCellPointerDown={handleCellPointerDown}
                    onCellPointerEnter={handleCellPointerEnter}
                    onCellHover={handleCellHover}
                    onGridPointerUp={stopDrag}
                    onGridPointerLeave={handleGridPointerLeave}
                  />
                </Box>

                {/* Level 3 Timeline Dock */}
                <TimelineDock
                  maxSteps={totalSteps}
                  currentStep={currentStep}
                  isPlaying={isAnimating}
                  speedId={speedId}
                  onTogglePlay={handleTogglePlay}
                  onStepChange={handleStepChange}
                  onChangeSpeed={setSpeedId}
                />
              </Box>

              {/* Level 3 Collapsible Right Inspector Panel */}
              <InspectorDrawer
                open={inspectorOpen}
                onClose={() => setInspectorOpen(false)}
                algorithm={algorithm}
                grid={grid}
                start={start}
                goal={goal}
                path={solveResult?.path}
                snapshot={snapshot}
                currentStep={currentStep}
                totalSteps={totalSteps}
                inspectedCoord={hoveredCoord}
                pinnedCoord={pinnedCoord}
                onPinCoord={(coord) => {
                  setPinnedCoord(coord);
                  setInspectorOpen(true);
                }}
                onClearPin={() => setPinnedCoord(null)}
              />
            </Box>

            {/* Tier 3: Compact 4-Metric Summary Bar */}
            <Box
              sx={{
                px: { xs: 1.5, md: 2 },
                py: 0.85,
                bgcolor: LAB_TOKENS.surfaceSubtle,
                borderTop: `1px solid ${LAB_TOKENS.border}`,
                flexShrink: 0
              }}
            >
              <Stack
                direction="row"
                spacing={{ xs: 2, md: 4 }}
                alignItems="center"
                justifyContent="space-between"
                flexWrap="wrap"
                useFlexGap
              >
                <Stack direction="row" spacing={{ xs: 2, md: 4 }} flexWrap="wrap" useFlexGap>
                  <SummaryMetric label="Trạng thái" value={statusText} toneColor={statusColor} />
                  <SummaryMetric
                    label="Nodes Expanded"
                    value={showMetricsValues ? formatMetricNumber(metrics.nodesExpanded) : '—'}
                  />
                  <SummaryMetric
                    label="Path Cost"
                    value={
                      showMetricsValues && metrics.pathFound
                        ? formatMetricNumber(metrics.pathCost)
                        : '—'
                    }
                  />
                  <SummaryMetric
                    label="Time (ms)"
                    value={
                      showMetricsValues
                        ? `${formatMetricNumber(metrics.executionTimeMs)} ms`
                        : '—'
                    }
                  />
                </Stack>

                  <Typography
                    variant="caption"
                    className="mono-nums"
                    sx={{ fontFamily: MONO_FONT, fontSize: 11.5, color: LAB_TOKENS.inkSubtle }}
                  >
                    {activePreset ? `${activePreset.name} · ` : ''}
                    {rows}×{cols} · {directionLabel} · {heuristicLabel}
                  </Typography>
                </Stack>
              </Box>
            </Paper>
          )}
        </Box>

        {/* Level 2 Popovers */}
        <MapBuilderPopover
          anchorEl={mapAnchorEl}
          open={Boolean(mapAnchorEl)}
          onClose={() => {
            setMapAnchorEl(null);
            setImportFeedback(null);
          }}
          rows={rows}
          cols={cols}
          presets={presets}
          presetsLoading={presetsLoading}
          presetsError={presetsError}
          selectedPresetId={selectedPresetId}
          onSelectPreset={handleSelectPreset}
          onRetryPresets={loadPresets}
          onChangeMapSize={handleChangeMapSize}
          onGenerateMaze={handleGenerateMaze}
          onGenerateRandom={handleGenerateRandom}
          onExportJson={handleExportMapJson}
          onImportJson={handleImportMapJson}
          importFeedback={importFeedback}
        />

        {!isCompareMode && (
          <AlgorithmConfigPopover
            anchorEl={configAnchorEl}
            open={Boolean(configAnchorEl)}
            onClose={() => setConfigAnchorEl(null)}
            algorithm={algorithm}
            heuristic={heuristic}
            onChangeHeuristic={handleChangeHeuristic}
            directionMode={directionMode}
            onChangeDirectionMode={handleChangeDirectionMode}
            preventCornerCutting={preventCornerCutting}
            onChangePreventCornerCutting={handleChangePreventCornerCutting}
            weight={weight}
            onChangeWeight={handleChangeWeight}
            heuristicHint={heuristicHint}
          />
        )}

        <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      </Box>
    </ThemeProvider>
  );
}

export default App;
