import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Slider,
  Stack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { ALGORITHMS, HEURISTICS } from '../types/pathfinding';
import { LAB_TOKENS, MONO_FONT, SERIF_FONT } from '../theme/labTheme';
import { buildAlgorithmTraceSnapshot } from '../engine/traceEngine';
import { formatCompareFormula } from '../utils/compareMetrics';
import GridBoard, { LegendStrip } from './GridBoard';
import TimelineDock from './TimelineDock';
import ComparisonCard from './ComparisonCard';

function formatShortNumber(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  const num = Number(val);
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function CompareGridPane({
  sideTag,
  title,
  accentColor,
  accentSoftColor,
  accentBorderColor,
  config,
  onChangeConfig,
  directionMode,
  rows,
  cols,
  grid,
  start,
  goal,
  result,
  currentStep,
  totalSteps,
  isAnimating,
  showCellF,
  drawTool,
  dragMode,
  hoveredCoord,
  onCellPointerDown,
  onCellPointerEnter,
  onCellHover,
  onGridPointerUp,
  onGridPointerLeave
}) {
  const containerRef = useRef(null);
  const [bounds, setBounds] = useState({ width: 520, height: 340 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setBounds({ width: rect.width, height: rect.height });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const paneTotalSteps = result?.steps?.length || 0;
  const clampedStep =
    paneTotalSteps > 0 ? Math.min(currentStep, paneTotalSteps - 1) : 0;

  const snapshot = useMemo(
    () => buildAlgorithmTraceSnapshot(result, clampedStep),
    [result, clampedStep]
  );

  const isDijkstra = config.algorithm === 'DIJKSTRA';
  const isWeighted = config.algorithm === 'WEIGHTED_ASTAR';
  const hasInadmissibleWarning =
    directionMode === 'EIGHT_WAY' && !isDijkstra && config.heuristic === 'MANHATTAN';

  const metrics = result?.metrics || null;
  const paneDoneEarly =
    paneTotalSteps > 0 && currentStep >= paneTotalSteps - 1 && totalSteps > paneTotalSteps;
  const paneFinished =
    Boolean(result) &&
    (!isAnimating || (paneTotalSteps > 0 && currentStep >= paneTotalSteps - 1));

  let stepBadgeText = null;
  let stepBadgeColor = LAB_TOKENS.inkMuted;
  let stepBadgeBg = LAB_TOKENS.surface;
  let stepBadgeBorder = LAB_TOKENS.border;

  if (paneTotalSteps > 0) {
    if (paneDoneEarly) {
      stepBadgeText = `Hoàn tất (${paneTotalSteps}/${paneTotalSteps})`;
      stepBadgeColor = metrics?.pathFound ? LAB_TOKENS.successText : LAB_TOKENS.backwardBorder;
      stepBadgeBg = metrics?.pathFound ? LAB_TOKENS.successBg : LAB_TOKENS.backwardOpen;
      stepBadgeBorder = metrics?.pathFound ? LAB_TOKENS.successBorder : LAB_TOKENS.backwardOpenBorder;
    } else {
      stepBadgeText = `Bước ${clampedStep + 1} / ${paneTotalSteps}`;
    }
  }

  let statusText = 'Sẵn sàng';
  let statusColor = LAB_TOKENS.inkMuted;
  if (metrics) {
    if (!paneFinished) {
      statusText = 'Đang chạy...';
      statusColor = accentColor;
    } else if (metrics.pathFound) {
      statusText = 'Tìm thấy';
      statusColor = LAB_TOKENS.start;
    } else {
      statusText = 'Không có đường';
      statusColor = LAB_TOKENS.backward;
    }
  }

  const algoSelectId = `compare-algo-${sideTag.toLowerCase()}`;
  const heuristicSelectId = `compare-heuristic-${sideTag.toLowerCase()}`;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        border: `1px solid ${LAB_TOKENS.border}`,
        borderRadius: '3px',
        bgcolor: LAB_TOKENS.surface,
        overflow: 'hidden',
        minWidth: 0
      }}
    >
      {/* Pane Header + Independent Configuration */}
      <Box
        sx={{
          px: 1.5,
          py: 1,
          bgcolor: LAB_TOKENS.surfaceSubtle,
          borderBottom: `1px solid ${LAB_TOKENS.border}`
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          useFlexGap
          sx={{ mb: 1 }}
        >
          <Stack direction="row" spacing={0.85} alignItems="center">
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 22,
                height: 22,
                borderRadius: '2px',
                fontFamily: MONO_FONT,
                fontSize: 12,
                fontWeight: 700,
                bgcolor: accentSoftColor,
                color: accentColor,
                border: `1px solid ${accentBorderColor}`
              }}
            >
              {sideTag}
            </Box>
            <Typography
              variant="subtitle2"
              sx={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 14.5,
                color: LAB_TOKENS.ink
              }}
            >
              {title}
            </Typography>
            <Typography
              variant="caption"
              className="mono-nums"
              sx={{
                fontFamily: MONO_FONT,
                fontSize: 11,
                color: accentColor,
                bgcolor: LAB_TOKENS.surface,
                border: `1px solid ${LAB_TOKENS.border}`,
                px: 0.75,
                py: 0.15,
                borderRadius: '2px'
              }}
            >
              {formatCompareFormula(config.algorithm, config.weight)}
            </Typography>
          </Stack>

          {stepBadgeText && (
            <Typography
              variant="caption"
              className="mono-nums"
              sx={{
                fontFamily: MONO_FONT,
                fontSize: 11,
                fontWeight: 600,
                px: 0.85,
                py: 0.2,
                borderRadius: '2px',
                color: stepBadgeColor,
                bgcolor: stepBadgeBg,
                border: `1px solid ${stepBadgeBorder}`
              }}
            >
              {stepBadgeText}
            </Typography>
          )}
        </Stack>

        {/* Independent Algorithm & Heuristic dropdowns */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <FormControl size="small" sx={{ flex: 1.2, minWidth: 150 }}>
            <InputLabel
              id={`${algoSelectId}-label`}
              sx={{ fontSize: 12, color: LAB_TOKENS.inkMuted }}
            >
              Thuật toán {sideTag}
            </InputLabel>
            <Select
              labelId={`${algoSelectId}-label`}
              label={`Thuật toán ${sideTag}`}
              value={config.algorithm}
              onChange={(e) => onChangeConfig({ algorithm: e.target.value })}
              sx={{
                fontSize: 12.5,
                fontWeight: 600,
                bgcolor: LAB_TOKENS.surface,
                '& .MuiSelect-select': { py: 0.65 }
              }}
            >
              {ALGORITHMS.map((algo) => (
                <MenuItem key={algo.id} value={algo.id} sx={{ fontSize: 12.5 }}>
                  {algo.shortLabel}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ flex: 1, minWidth: 135 }} disabled={isDijkstra}>
            <InputLabel
              id={`${heuristicSelectId}-label`}
              sx={{ fontSize: 12, color: LAB_TOKENS.inkMuted }}
            >
              Heuristic {sideTag}
            </InputLabel>
            <Select
              labelId={`${heuristicSelectId}-label`}
              label={`Heuristic ${sideTag}`}
              value={isDijkstra ? 'MANHATTAN' : config.heuristic}
              onChange={(e) => onChangeConfig({ heuristic: e.target.value })}
              renderValue={(val) =>
                isDijkstra
                  ? 'h(n) = 0'
                  : HEURISTICS.find((h) => h.id === val)?.label || val
              }
              sx={{
                fontSize: 12.5,
                bgcolor: LAB_TOKENS.surface,
                '& .MuiSelect-select': { py: 0.65 }
              }}
            >
              {HEURISTICS.map((h) => (
                <MenuItem key={h.id} value={h.id} sx={{ fontSize: 12.5 }}>
                  {h.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        {/* Conditional Weight w slider ONLY for Weighted A* */}
        {isWeighted && (
          <Box
            sx={{
              mt: 1,
              px: 1.25,
              py: 0.5,
              bgcolor: LAB_TOKENS.surface,
              border: `1px solid ${LAB_TOKENS.border}`,
              borderRadius: '3px'
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography
                variant="caption"
                sx={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: LAB_TOKENS.inkMuted,
                  whiteSpace: 'nowrap'
                }}
              >
                Trọng số w ({sideTag})
              </Typography>
              <Slider
                size="small"
                aria-label={`Trọng số w Thuật toán ${sideTag}`}
                value={config.weight}
                min={1.0}
                max={5.0}
                step={0.1}
                onChange={(_, val) => {
                  if (typeof val === 'number') onChangeConfig({ weight: val });
                }}
                sx={{ color: accentColor, py: 0.75 }}
              />
              <Typography
                variant="caption"
                className="mono-nums"
                sx={{
                  fontFamily: MONO_FONT,
                  fontSize: 12,
                  fontWeight: 700,
                  color: accentColor,
                  minWidth: 46,
                  textAlign: 'right'
                }}
              >
                w={Number(config.weight).toFixed(1)}
              </Typography>
            </Stack>
          </Box>
        )}

        {hasInadmissibleWarning && (
          <Box
            sx={{
              mt: 0.85,
              px: 1.1,
              py: 0.45,
              bgcolor: LAB_TOKENS.warnBg,
              border: `1px solid ${LAB_TOKENS.overlapOpenBorder}`,
              borderLeft: `3px solid ${LAB_TOKENS.overlap}`,
              borderRadius: '2px'
            }}
          >
            <Typography variant="caption" sx={{ fontSize: 11, color: LAB_TOKENS.warnText }}>
              Manhattan không admissible khi đi 8 hướng; nên chọn Octile hoặc Euclidean.
            </Typography>
          </Box>
        )}
      </Box>

      {/* Synchronized Grid Canvas */}
      <Box
        ref={containerRef}
        sx={{
          height: { xs: 300, md: 360, lg: 'clamp(330px, 46vh, 460px)' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 1.25,
          bgcolor: LAB_TOKENS.surface,
          overflow: 'auto'
        }}
      >
        <GridBoard
          grid={grid}
          start={start}
          goal={goal}
          snapshot={snapshot}
          path={result?.path}
          bounds={bounds}
          showCellF={showCellF}
          inspectedCoord={hoveredCoord}
          showNextTop={false}
          drawTool={drawTool}
          isDraggingEndpoint={dragMode === 'START' || dragMode === 'GOAL'}
          ariaLabel={`Lưới ${sideTag} ${rows}×${cols}`}
          onCellPointerDown={onCellPointerDown}
          onCellPointerEnter={onCellPointerEnter}
          onCellHover={onCellHover}
          onGridPointerUp={onGridPointerUp}
          onGridPointerLeave={onGridPointerLeave}
        />
      </Box>

      {/* Compact Pane Metric Footer */}
      <Box
        sx={{
          px: 1.5,
          py: 0.7,
          bgcolor: LAB_TOKENS.surfaceSubtle,
          borderTop: `1px solid ${LAB_TOKENS.border}`
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          useFlexGap
        >
          <Typography
            variant="caption"
            sx={{ fontSize: 11.5, fontWeight: 700, color: statusColor }}
          >
            {statusText}
          </Typography>
          <Stack direction="row" spacing={1.75} flexWrap="wrap" useFlexGap>
            <Typography
              variant="caption"
              className="mono-nums"
              sx={{ fontFamily: MONO_FONT, fontSize: 11.5, color: LAB_TOKENS.inkMuted }}
            >
              Expanded:{' '}
              <Box component="strong" sx={{ color: LAB_TOKENS.ink }}>
                {paneFinished && metrics ? formatShortNumber(metrics.nodesExpanded) : '—'}
              </Box>
            </Typography>
            <Typography
              variant="caption"
              className="mono-nums"
              sx={{ fontFamily: MONO_FONT, fontSize: 11.5, color: LAB_TOKENS.inkMuted }}
            >
              Cost:{' '}
              <Box component="strong" sx={{ color: LAB_TOKENS.ink }}>
                {paneFinished && metrics?.pathFound ? formatShortNumber(metrics.pathCost) : '—'}
              </Box>
            </Typography>
            <Typography
              variant="caption"
              className="mono-nums"
              sx={{ fontFamily: MONO_FONT, fontSize: 11.5, color: LAB_TOKENS.inkMuted }}
            >
              Time:{' '}
              <Box component="strong" sx={{ color: LAB_TOKENS.ink }}>
                {paneFinished && metrics
                  ? `${formatShortNumber(metrics.executionTimeMs)} ms`
                  : '—'}
              </Box>
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}

export default function CompareWorkspace({
  rows,
  cols,
  grid,
  start,
  goal,
  drawTool,
  onChangeDrawTool,
  dragMode,
  onCellPointerDown,
  onCellPointerEnter,
  onGridPointerUp,
  hoveredCoord,
  onCellHover,
  onGridPointerLeave,
  onClearPath,
  onClearWalls,
  activePreset,
  mapAnchorEl,
  onOpenMapPopover,
  directionMode,
  onChangeDirectionMode,
  preventCornerCutting,
  onChangePreventCornerCutting,
  showCellF,
  onToggleShowCellF,
  configA,
  onChangeConfigA,
  configB,
  onChangeConfigB,
  compareResult,
  currentStep,
  totalSteps,
  isAnimating,
  speedId,
  onTogglePlay,
  onStepChange,
  onChangeSpeed,
  error,
  onClearError
}) {
  const hasBidirectional =
    configA.algorithm === 'BIDIRECTIONAL_ASTAR' ||
    configB.algorithm === 'BIDIRECTIONAL_ASTAR';
  const isEightWay = directionMode === 'EIGHT_WAY';

  return (
    <Stack spacing={1.5}>
      <Paper
        sx={{
          border: `1px solid ${LAB_TOKENS.border}`,
          bgcolor: LAB_TOKENS.surface,
          overflow: 'hidden'
        }}
      >
        {/* Synchronized Compare Map & Movement Toolbar */}
        <Box
          sx={{
            px: { xs: 1.25, md: 2 },
            py: 0.9,
            bgcolor: LAB_TOKENS.surfaceSubtle,
            borderBottom: `1px solid ${LAB_TOKENS.border}`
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
                  if (val) onChangeDrawTool(val);
                }}
                aria-label="Công cụ vẽ bản đồ đồng bộ"
              >
                <ToggleButton value="WALL" sx={{ px: 1.25, py: 0.35, fontSize: 12.5 }}>
                  Vẽ tường
                </ToggleButton>
                <ToggleButton value="ERASE" sx={{ px: 1.25, py: 0.35, fontSize: 12.5 }}>
                  Tẩy
                </ToggleButton>
              </ToggleButtonGroup>

              <Button
                size="small"
                variant="outlined"
                onClick={onClearPath}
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
                onClick={onClearWalls}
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
                onClick={onOpenMapPopover}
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

              <ToggleButtonGroup
                size="small"
                exclusive
                value={directionMode}
                onChange={(_, val) => {
                  if (val) onChangeDirectionMode(val);
                }}
                aria-label="Chế độ di chuyển so sánh"
              >
                <ToggleButton value="FOUR_WAY" sx={{ px: 1.1, py: 0.35, fontSize: 12.5 }}>
                  4 hướng
                </ToggleButton>
                <ToggleButton value="EIGHT_WAY" sx={{ px: 1.1, py: 0.35, fontSize: 12.5 }}>
                  8 hướng
                </ToggleButton>
              </ToggleButtonGroup>

              <FormControlLabel
                sx={{ ml: 0.25, mr: 0.5 }}
                control={
                  <Switch
                    size="small"
                    checked={preventCornerCutting}
                    disabled={!isEightWay}
                    onChange={(e) => onChangePreventCornerCutting(e.target.checked)}
                  />
                }
                label={
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: 12,
                      color: isEightWay ? LAB_TOKENS.ink : LAB_TOKENS.inkSubtle
                    }}
                  >
                    Chặn cắt góc
                  </Typography>
                }
              />

              <Button
                size="small"
                variant="outlined"
                aria-pressed={showCellF}
                title="Hiện giá trị f trên ô (khi ô đủ lớn ≥ 22px)"
                onClick={onToggleShowCellF}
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
            </Stack>

            <LegendStrip isBidirectional={hasBidirectional} />
          </Stack>
        </Box>

        {error && (
          <Alert
            severity="error"
            onClose={onClearError}
            sx={{
              borderRadius: 0,
              borderBottom: `1px solid ${LAB_TOKENS.backwardOpenBorder}`,
              bgcolor: LAB_TOKENS.backwardOpen,
              color: LAB_TOKENS.backwardBorder,
              py: 0.35,
              '& .MuiAlert-icon': { color: LAB_TOKENS.backward }
            }}
          >
            {error}
          </Alert>
        )}

        {/* Dual Synchronized Grids */}
        <Box
          sx={{
            p: { xs: 1.25, md: 1.5 },
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
            gap: 1.5,
            bgcolor: LAB_TOKENS.bg
          }}
        >
          <CompareGridPane
            sideTag="A"
            title="Thuật toán A"
            accentColor={LAB_TOKENS.accentDark}
            accentSoftColor={LAB_TOKENS.accentSoft}
            accentBorderColor={LAB_TOKENS.accentSoftBorder}
            config={configA}
            onChangeConfig={onChangeConfigA}
            directionMode={directionMode}
            rows={rows}
            cols={cols}
            grid={grid}
            start={start}
            goal={goal}
            result={compareResult?.first || null}
            currentStep={currentStep}
            totalSteps={totalSteps}
            isAnimating={isAnimating}
            showCellF={showCellF}
            drawTool={drawTool}
            dragMode={dragMode}
            hoveredCoord={hoveredCoord}
            onCellPointerDown={onCellPointerDown}
            onCellPointerEnter={onCellPointerEnter}
            onCellHover={onCellHover}
            onGridPointerUp={onGridPointerUp}
            onGridPointerLeave={onGridPointerLeave}
          />

          <CompareGridPane
            sideTag="B"
            title="Thuật toán B"
            accentColor={LAB_TOKENS.warnText}
            accentSoftColor={LAB_TOKENS.warnBg}
            accentBorderColor={LAB_TOKENS.overlapOpenBorder}
            config={configB}
            onChangeConfig={onChangeConfigB}
            directionMode={directionMode}
            rows={rows}
            cols={cols}
            grid={grid}
            start={start}
            goal={goal}
            result={compareResult?.second || null}
            currentStep={currentStep}
            totalSteps={totalSteps}
            isAnimating={isAnimating}
            showCellF={showCellF}
            drawTool={drawTool}
            dragMode={dragMode}
            hoveredCoord={hoveredCoord}
            onCellPointerDown={onCellPointerDown}
            onCellPointerEnter={onCellPointerEnter}
            onCellHover={onCellHover}
            onGridPointerUp={onGridPointerUp}
            onGridPointerLeave={onGridPointerLeave}
          />
        </Box>

        {/* Shared StepPlayer TimelineDock */}
        <TimelineDock
          maxSteps={totalSteps}
          currentStep={currentStep}
          isPlaying={isAnimating}
          speedId={speedId}
          onTogglePlay={onTogglePlay}
          onStepChange={onStepChange}
          onChangeSpeed={onChangeSpeed}
        />
      </Paper>

      {/* Performance & Trade-off Comparison Card */}
      <ComparisonCard
        compareResult={compareResult}
        isAnimating={isAnimating}
        configA={configA}
        configB={configB}
      />
    </Stack>
  );
}
