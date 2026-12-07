import React, { memo, useMemo } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { CELL_WALL } from '../types/pathfinding';
import { LAB_TOKENS, MONO_FONT } from '../theme/labTheme';

function formatShortF(val) {
  if (val === undefined || val === null || Number.isNaN(Number(val))) return '';
  const num = Number(val);
  if (Number.isInteger(num)) return String(num);
  return num >= 100 ? num.toFixed(0) : num.toFixed(1);
}

const GridCell = memo(function GridCell({
  row,
  col,
  cellType,
  isStart,
  isGoal,
  isCurrent,
  isNextTop,
  isMeeting,
  isPath,
  isInspected,
  isPinned,
  inForwardOpen,
  inForwardClosed,
  inBackwardOpen,
  inBackwardClosed,
  showCellF,
  cellFValue,
  cellSize,
  drawTool,
  isDraggingEndpoint,
  onPointerDown,
  onPointerEnter
}) {
  let bg = LAB_TOKENS.surface;
  let borderColor = LAB_TOKENS.gridLine;
  let label = null;
  let textColor = LAB_TOKENS.ink;
  let extraClass = '';
  let boxShadow = 'none';
  let cursor = drawTool === 'INSPECT' ? 'pointer' : 'crosshair';
  let title;

  if (isStart) {
    bg = LAB_TOKENS.start;
    borderColor = LAB_TOKENS.startBorder;
    label = 'S';
    textColor = '#FFFFFF';
    cursor = drawTool === 'INSPECT' ? 'pointer' : isDraggingEndpoint ? 'grabbing' : 'grab';
    title = drawTool === 'INSPECT' ? 'Nhấn để soi ô Start' : 'Kéo để di chuyển điểm Start';
  } else if (isGoal) {
    bg = LAB_TOKENS.goal;
    borderColor = LAB_TOKENS.goalBorder;
    label = 'G';
    textColor = '#FFFFFF';
    boxShadow = 'inset 0 0 0 1.5px #FFFFFF';
    cursor = drawTool === 'INSPECT' ? 'pointer' : isDraggingEndpoint ? 'grabbing' : 'grab';
    title = drawTool === 'INSPECT' ? 'Nhấn để soi ô Goal' : 'Kéo để di chuyển điểm Goal';
  } else if (cellType === CELL_WALL) {
    bg = LAB_TOKENS.wall;
    borderColor = LAB_TOKENS.wallBorder;
    extraClass = 'blueprint-wall-cell';
  } else if (isMeeting) {
    bg = LAB_TOKENS.meeting;
    borderColor = LAB_TOKENS.meetingBorder;
    label = '★';
    textColor = '#FFFFFF';
    boxShadow = 'inset 0 0 0 1.5px #FFFFFF';
    title = 'Điểm gặp nhau (Meeting Node)';
  } else if (isPath) {
    bg = LAB_TOKENS.pathFill;
    borderColor = LAB_TOKENS.pathBorder;
    textColor = LAB_TOKENS.pathText;
    extraClass = 'grid-cell-path';
  } else if (inForwardClosed && inBackwardClosed) {
    bg = LAB_TOKENS.overlap;
    borderColor = LAB_TOKENS.overlapBorder;
    textColor = '#FFFFFF';
    extraClass = 'grid-cell-closed';
  } else if (inForwardClosed) {
    bg = LAB_TOKENS.forward;
    borderColor = LAB_TOKENS.forwardBorder;
    textColor = '#FFFFFF';
    extraClass = 'grid-cell-closed';
  } else if (inBackwardClosed) {
    bg = LAB_TOKENS.backward;
    borderColor = LAB_TOKENS.backwardBorder;
    textColor = '#FFFFFF';
    extraClass = 'grid-cell-closed';
  } else if (inForwardOpen && inBackwardOpen) {
    bg = LAB_TOKENS.overlapOpen;
    borderColor = LAB_TOKENS.overlapOpenBorder;
    textColor = LAB_TOKENS.overlapBorder;
    extraClass = 'grid-cell-open';
  } else if (inForwardOpen) {
    bg = LAB_TOKENS.forwardOpen;
    borderColor = LAB_TOKENS.forwardOpenBorder;
    textColor = LAB_TOKENS.forwardBorder;
    extraClass = 'grid-cell-open';
  } else if (inBackwardOpen) {
    bg = LAB_TOKENS.backwardOpen;
    borderColor = LAB_TOKENS.backwardOpenBorder;
    textColor = LAB_TOKENS.backwardBorder;
    extraClass = 'grid-cell-open';
  }

  if (isPinned) {
    boxShadow = `inset 0 0 0 2.5px ${LAB_TOKENS.ink}`;
  } else if (isInspected) {
    boxShadow = `inset 0 0 0 2px ${LAB_TOKENS.ink}`;
  } else if (isCurrent && !isStart && !isGoal && !isMeeting) {
    boxShadow = `inset 0 0 0 2px ${LAB_TOKENS.pathFill}`;
  } else if (isNextTop && !isStart && !isGoal && !isMeeting) {
    boxShadow = `inset 0 0 0 2px ${LAB_TOKENS.nextTopBorder}`;
  }

  const canDisplayF =
    label === null &&
    cellType !== CELL_WALL &&
    showCellF &&
    cellSize >= 22 &&
    cellFValue !== undefined &&
    cellFValue !== null;

  const displayLabel = label !== null ? label : canDisplayF ? formatShortF(cellFValue) : null;
  const fontSize =
    label === null && displayLabel !== null
      ? Math.max(8, Math.floor(cellSize * 0.34))
      : Math.max(10, Math.floor(cellSize * 0.48));

  return (
    <div
      className={extraClass || undefined}
      title={title}
      data-row={row}
      data-col={col}
      onPointerDown={(e) => onPointerDown(row, col, e)}
      onPointerEnter={() => onPointerEnter(row, col)}
      style={{
        width: cellSize,
        height: cellSize,
        backgroundColor: bg,
        borderRight: `1px solid ${borderColor}`,
        borderBottom: `1px solid ${borderColor}`,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: MONO_FONT,
        fontSize,
        fontWeight: 700,
        color: textColor,
        userSelect: 'none',
        cursor,
        boxShadow,
        transition: 'background-color 90ms ease'
      }}
    >
      {displayLabel}
    </div>
  );
});

const SINGLE_LEGEND_ITEMS = [
  { label: 'Start', hint: 'Điểm xuất phát (S)', bg: LAB_TOKENS.start, border: LAB_TOKENS.startBorder },
  { label: 'Goal', hint: 'Điểm đích (G)', bg: LAB_TOKENS.goal, border: LAB_TOKENS.goalBorder, innerRing: true },
  { label: 'Tường', hint: 'Ô vật cản không thể đi qua', bg: LAB_TOKENS.wall, border: LAB_TOKENS.wallBorder, hatch: true },
  { label: 'Open', hint: 'Ô đang nằm trong hàng đợi ưu tiên (Open Set)', bg: LAB_TOKENS.forwardOpen, border: LAB_TOKENS.forwardOpenBorder },
  { label: 'Closed', hint: 'Ô đã mở rộng và đóng (Closed Set)', bg: LAB_TOKENS.forward, border: LAB_TOKENS.forwardBorder },
  { label: 'Đường đi', hint: 'Đường đi kết quả từ Start tới Goal', bg: LAB_TOKENS.pathFill, border: LAB_TOKENS.pathBorder }
];

const BIDIR_LEGEND_ITEMS = [
  { label: 'Start', hint: 'Điểm xuất phát (S)', bg: LAB_TOKENS.start, border: LAB_TOKENS.startBorder },
  { label: 'Goal', hint: 'Điểm đích (G)', bg: LAB_TOKENS.goal, border: LAB_TOKENS.goalBorder, innerRing: true },
  { label: 'Tường', hint: 'Ô vật cản không thể đi qua', bg: LAB_TOKENS.wall, border: LAB_TOKENS.wallBorder, hatch: true },
  { label: 'Forward (Open)', hint: 'Biên tìm kiếm thuận từ Start', bg: LAB_TOKENS.forwardOpen, border: LAB_TOKENS.forwardOpenBorder },
  { label: 'Forward (Closed)', hint: 'Vùng đã duyệt từ Start', bg: LAB_TOKENS.forward, border: LAB_TOKENS.forwardBorder },
  { label: 'Backward (Open)', hint: 'Biên tìm kiếm ngược từ Goal', bg: LAB_TOKENS.backwardOpen, border: LAB_TOKENS.backwardOpenBorder },
  { label: 'Backward (Closed)', hint: 'Vùng đã duyệt từ Goal', bg: LAB_TOKENS.backward, border: LAB_TOKENS.backwardBorder },
  { label: 'Gặp nhau ★', hint: 'Điểm giao nối tối ưu hai đầu', bg: LAB_TOKENS.meeting, border: LAB_TOKENS.meetingBorder, innerRing: true },
  { label: 'Đường đi', hint: 'Đường đi kết quả nối Start và Goal', bg: LAB_TOKENS.pathFill, border: LAB_TOKENS.pathBorder }
];

export function LegendStrip({ isBidirectional = false }) {
  const items = isBidirectional ? BIDIR_LEGEND_ITEMS : SINGLE_LEGEND_ITEMS;

  return (
    <Box
      role="region"
      aria-label="Chú thích màu lưới"
      sx={{
        px: 1,
        py: 0.35,
        borderRadius: '3px',
        bgcolor: LAB_TOKENS.surface,
        border: `1px solid ${LAB_TOKENS.border}`
      }}
    >
      <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap alignItems="center">
        {items.map((item) => (
          <Stack
            key={item.label}
            direction="row"
            spacing={0.55}
            alignItems="center"
            title={item.hint}
          >
            <Box
              className={item.hatch ? 'blueprint-wall-cell' : undefined}
              sx={{
                width: 12,
                height: 12,
                borderRadius: '2px',
                bgcolor: item.bg,
                border: `1px solid ${item.border}`,
                boxShadow: item.innerRing ? 'inset 0 0 0 1.5px #FFFFFF' : 'none',
                flexShrink: 0
              }}
            />
            <Typography
              variant="caption"
              sx={{ fontSize: 11.5, color: LAB_TOKENS.ink, fontWeight: 500, whiteSpace: 'nowrap' }}
            >
              {item.label}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

export default function GridBoard({
  grid,
  start,
  goal,
  snapshot,
  path,
  bounds,
  showCellF = false,
  inspectedCoord = null,
  pinnedCoord = null,
  showNextTop = false,
  drawTool = 'WALL',
  isDraggingEndpoint = false,
  ariaLabel,
  onCellPointerDown,
  onCellPointerEnter,
  onCellHover,
  onGridPointerUp,
  onGridPointerLeave
}) {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  const cellSize = useMemo(() => {
    if (!rows || !cols) return 24;
    const availW = Math.max(240, (bounds?.width || 840) - 24);
    const availH = Math.max(200, (bounds?.height || 520) - 24);
    const fit = Math.floor(Math.min(availW / cols, availH / rows));
    return Math.max(12, Math.min(38, fit));
  }, [bounds?.width, bounds?.height, rows, cols]);

  const pathSet = useMemo(() => {
    const set = new Set();
    if (snapshot?.showFinalPath && Array.isArray(path)) {
      for (const p of path) {
        set.add(`${p.row},${p.col}`);
      }
    }
    return set;
  }, [path, snapshot?.showFinalPath]);

  const svgPoints = useMemo(() => {
    if (!snapshot?.showFinalPath || !Array.isArray(path) || path.length < 2) {
      return '';
    }
    return path
      .map((p) => `${p.col * cellSize + cellSize / 2},${p.row * cellSize + cellSize / 2}`)
      .join(' ');
  }, [path, snapshot?.showFinalPath, cellSize]);

  const pathStrokeLength = useMemo(() => {
    if (!snapshot?.showFinalPath || !Array.isArray(path) || path.length < 2) {
      return 0;
    }
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      const dx = (path[i].col - path[i - 1].col) * cellSize;
      const dy = (path[i].row - path[i - 1].row) * cellSize;
      total += Math.hypot(dx, dy);
    }
    return Math.max(1, Math.ceil(total));
  }, [path, snapshot?.showFinalPath, cellSize]);

  const meetingPoint = snapshot?.meetingPoint || null;
  const showMeetingOverlay = Boolean(meetingPoint && snapshot?.showFinalPath);
  const meetingCx = meetingPoint ? meetingPoint.col * cellSize + cellSize / 2 : 0;
  const meetingCy = meetingPoint ? meetingPoint.row * cellSize + cellSize / 2 : 0;

  const currentKey = snapshot?.poppedNode
    ? `${snapshot.poppedNode.row},${snapshot.poppedNode.col}`
    : null;
  const nextTopFKey =
    showNextTop && snapshot?.nextTopForward
      ? `${snapshot.nextTopForward.row},${snapshot.nextTopForward.col}`
      : null;
  const nextTopBKey =
    showNextTop && snapshot?.nextTopBackward
      ? `${snapshot.nextTopBackward.row},${snapshot.nextTopBackward.col}`
      : null;

  const width = cols * cellSize;
  const height = rows * cellSize;

  const handleEnterCell = (row, col) => {
    if (onCellPointerEnter) onCellPointerEnter(row, col);
    if (onCellHover) onCellHover(row, col);
  };

  return (
    <Box
      onContextMenu={(e) => e.preventDefault()}
      onPointerUp={onGridPointerUp}
      onPointerLeave={onGridPointerLeave}
      sx={{
        position: 'relative',
        width,
        height,
        borderTop: `1px solid ${LAB_TOKENS.borderStrong}`,
        borderLeft: `1px solid ${LAB_TOKENS.borderStrong}`,
        bgcolor: LAB_TOKENS.surface,
        userSelect: 'none',
        touchAction: 'none',
        flexShrink: 0
      }}
    >
      <div
        role="grid"
        aria-label={ariaLabel || `Lưới tìm đường ${rows}×${cols}`}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${rows}, ${cellSize}px)`
        }}
      >
        {grid.map((rowArr, r) =>
          rowArr.map((cellType, c) => {
            const key = `${r},${c}`;
            const isStart = start.row === r && start.col === c;
            const isGoal = goal.row === r && goal.col === c;
            const isMeeting =
              meetingPoint &&
              meetingPoint.row === r &&
              meetingPoint.col === c;
            const isPinned = pinnedCoord && pinnedCoord.row === r && pinnedCoord.col === c;
            const isInspected =
              inspectedCoord && inspectedCoord.row === r && inspectedCoord.col === c;

            const info = snapshot?.nodeInfo?.get(key);
            const cellFValue =
              info?.latestDirection === 'BACKWARD'
                ? info?.backward?.f ?? info?.forward?.f
                : info?.forward?.f ?? info?.backward?.f;

            return (
              <GridCell
                key={key}
                row={r}
                col={c}
                cellType={cellType}
                isStart={isStart}
                isGoal={isGoal}
                isCurrent={currentKey === key}
                isNextTop={nextTopFKey === key || nextTopBKey === key}
                isMeeting={Boolean(isMeeting)}
                isPath={pathSet.has(key)}
                isInspected={Boolean(isInspected)}
                isPinned={Boolean(isPinned)}
                inForwardOpen={snapshot?.forwardOpenSet?.has(key) || false}
                inForwardClosed={snapshot?.forwardClosedSet?.has(key) || false}
                inBackwardOpen={snapshot?.backwardOpenSet?.has(key) || false}
                inBackwardClosed={snapshot?.backwardClosedSet?.has(key) || false}
                showCellF={showCellF}
                cellFValue={cellFValue}
                cellSize={cellSize}
                drawTool={drawTool}
                isDraggingEndpoint={isDraggingEndpoint}
                onPointerDown={onCellPointerDown}
                onPointerEnter={handleEnterCell}
              />
            );
          })
        )}
      </div>

      {(svgPoints || showMeetingOverlay) && (
        <svg
          width={width}
          height={height}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            pointerEvents: 'none'
          }}
        >
          {svgPoints && (
            <>
              <polyline
                className="path-polyline-draw"
                points={svgPoints}
                fill="none"
                stroke={LAB_TOKENS.surface}
                strokeOpacity={0.85}
                strokeWidth={Math.max(4, cellSize * 0.24)}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={pathStrokeLength}
                style={{ '--path-len': pathStrokeLength }}
              />
              <polyline
                className="path-polyline-draw"
                points={svgPoints}
                fill="none"
                stroke={LAB_TOKENS.pathStroke}
                strokeWidth={Math.max(2, cellSize * 0.13)}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={pathStrokeLength}
                style={{ '--path-len': pathStrokeLength }}
              />
            </>
          )}

          {showMeetingOverlay && (
            <g data-testid="meeting-node-badge" className="meeting-badge-pop">
              <circle
                cx={meetingCx}
                cy={meetingCy}
                r={Math.max(7, cellSize * 0.4)}
                fill={LAB_TOKENS.meeting}
                stroke={LAB_TOKENS.surface}
                strokeWidth={1.75}
              />
              <text
                x={meetingCx}
                y={meetingCy}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#FFFFFF"
                fontSize={Math.max(9, Math.floor(cellSize * 0.44))}
                fontWeight="700"
              >
                ★
              </text>
            </g>
          )}
        </svg>
      )}
    </Box>
  );
}
