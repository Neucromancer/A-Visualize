import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography
} from '@mui/material';
import { CELL_WALL } from '../types/pathfinding';
import { LAB_TOKENS, MONO_FONT, SERIF_FONT } from '../theme/labTheme';

function fmt(val) {
  if (val === undefined || val === null || Number.isNaN(Number(val))) return '—';
  const num = Number(val);
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function fmtParent(node) {
  if (!node || node.parentRow === null || node.parentRow === undefined) return '—';
  return `(${node.parentRow}, ${node.parentCol})`;
}

function getOutcomeBadge(outcome) {
  switch (outcome) {
    case 'PUSH_NEW':
      return { label: 'PUSH MỚI', bg: LAB_TOKENS.pushBg, color: LAB_TOKENS.pushText };
    case 'RELAX_UPDATE':
      return { label: 'RELAX (GIẢM g)', bg: LAB_TOKENS.relaxBg, color: LAB_TOKENS.relaxText };
    case 'SKIP_CLOSED':
      return { label: 'BỎ QUA (CLOSED)', bg: LAB_TOKENS.skipBg, color: LAB_TOKENS.skipText };
    case 'SKIP_WORSE_G':
      return { label: 'BỎ QUA (g ≥ cũ)', bg: LAB_TOKENS.warnBg, color: LAB_TOKENS.warnText };
    default:
      return { label: outcome || 'XÉT', bg: LAB_TOKENS.skipBg, color: LAB_TOKENS.skipText };
  }
}

function PriorityQueueTable({
  title,
  accentColor,
  entries,
  algorithm,
  emptyLabel,
  onPinCoord
}) {
  const isDijkstra = algorithm === 'DIJKSTRA';
  const isGreedy = algorithm === 'GREEDY_BEST_FIRST';

  return (
    <Box
      sx={{
        border: `1px solid ${LAB_TOKENS.border}`,
        borderTop: `3px solid ${accentColor}`,
        borderRadius: '3px',
        bgcolor: LAB_TOKENS.surface,
        overflow: 'hidden'
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          px: 1.25,
          py: 0.7,
          bgcolor: LAB_TOKENS.surfaceSubtle,
          borderBottom: `1px solid ${LAB_TOKENS.border}`
        }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 12, color: LAB_TOKENS.ink }}>
          {title}
        </Typography>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Typography
            variant="caption"
            className="mono-nums"
            sx={{ fontFamily: MONO_FONT, fontSize: 11, color: LAB_TOKENS.inkMuted }}
          >
            {entries.length} ô
          </Typography>
          {entries.length > 0 && (
            <Chip
              size="small"
              label={`Top f = ${fmt(entries[0].f)}`}
              sx={{
                height: 20,
                fontSize: 10.5,
                fontFamily: MONO_FONT,
                bgcolor: accentColor,
                color: '#FFFFFF'
              }}
            />
          )}
        </Stack>
      </Stack>

      {entries.length === 0 ? (
        <Typography variant="caption" sx={{ display: 'block', p: 1.25, color: LAB_TOKENS.inkSubtle }}>
          {emptyLabel}
        </Typography>
      ) : (
        <TableContainer sx={{ maxHeight: 200 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontFamily: MONO_FONT, fontSize: 11, fontWeight: 700, py: 0.5, bgcolor: LAB_TOKENS.surfaceSubtle }}>
                  Ô (r, c)
                </TableCell>
                <TableCell align="right" sx={{ fontFamily: MONO_FONT, fontSize: 11, fontWeight: 700, py: 0.5, bgcolor: LAB_TOKENS.surfaceSubtle }}>
                  f
                </TableCell>
                <TableCell align="right" sx={{ fontFamily: MONO_FONT, fontSize: 11, fontWeight: 700, py: 0.5, bgcolor: LAB_TOKENS.surfaceSubtle }}>
                  g
                </TableCell>
                <TableCell align="right" sx={{ fontFamily: MONO_FONT, fontSize: 11, fontWeight: 700, py: 0.5, bgcolor: LAB_TOKENS.surfaceSubtle }}>
                  h
                </TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 0.5, bgcolor: LAB_TOKENS.surfaceSubtle }}>
                  Nhãn
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {entries.slice(0, 40).map((entry, idx) => {
                const tag =
                  entry.stepTag === 'RELAX_UPDATE'
                    ? { label: 'RELAX', bg: LAB_TOKENS.relaxBg, color: LAB_TOKENS.relaxText }
                    : entry.stepTag === 'PUSH_NEW'
                      ? { label: 'MỚI', bg: LAB_TOKENS.pushBg, color: LAB_TOKENS.pushText }
                      : null;

                return (
                  <TableRow
                    key={`${entry.row}-${entry.col}`}
                    hover
                    onClick={() => onPinCoord({ row: entry.row, col: entry.col })}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: idx === 0 ? LAB_TOKENS.accentSoft : 'transparent',
                      '& td': {
                        py: 0.45,
                        fontSize: 11.5,
                        borderColor: LAB_TOKENS.border
                      }
                    }}
                  >
                    <TableCell className="mono-nums" sx={{ fontFamily: MONO_FONT, fontWeight: idx === 0 ? 700 : 500 }}>
                      ({entry.row}, {entry.col})
                    </TableCell>
                    <TableCell align="right" className="mono-nums" sx={{ fontFamily: MONO_FONT, fontWeight: 700 }}>
                      {fmt(entry.f)}
                    </TableCell>
                    <TableCell
                      align="right"
                      className="mono-nums"
                      sx={{ fontFamily: MONO_FONT, color: isGreedy ? LAB_TOKENS.inkSubtle : LAB_TOKENS.ink }}
                    >
                      {fmt(entry.g)}
                    </TableCell>
                    <TableCell
                      align="right"
                      className="mono-nums"
                      sx={{ fontFamily: MONO_FONT, color: isDijkstra ? LAB_TOKENS.inkSubtle : LAB_TOKENS.ink }}
                    >
                      {fmt(entry.h)}
                    </TableCell>
                    <TableCell>
                      {tag ? (
                        <Box
                          component="span"
                          sx={{
                            px: 0.55,
                            py: 0.1,
                            borderRadius: '2px',
                            fontSize: 10,
                            fontWeight: 700,
                            bgcolor: tag.bg,
                            color: tag.color
                          }}
                        >
                          {tag.label}
                        </Box>
                      ) : idx === 0 ? (
                        <Typography variant="caption" sx={{ fontSize: 10.5, color: LAB_TOKENS.accentDark, fontWeight: 600 }}>
                          Kế tiếp
                        </Typography>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default function InspectorDrawer({
  open,
  onClose,
  algorithm,
  grid,
  start,
  goal,
  path,
  snapshot,
  currentStep,
  totalSteps,
  inspectedCoord,
  pinnedCoord,
  onPinCoord,
  onClearPin
}) {
  const [pqTab, setPqTab] = useState('FORWARD');

  const pathSet = useMemo(() => {
    const set = new Set();
    if (snapshot?.showFinalPath && Array.isArray(path)) {
      for (const p of path) {
        set.add(`${p.row},${p.col}`);
      }
    }
    return set;
  }, [path, snapshot?.showFinalPath]);

  if (!open) {
    return null;
  }

  const isBidirectional = algorithm === 'BIDIRECTIONAL_ASTAR';
  const activeCoord = pinnedCoord || inspectedCoord;
  const activeKey = activeCoord ? `${activeCoord.row},${activeCoord.col}` : null;
  const cellVal = activeCoord ? grid[activeCoord.row]?.[activeCoord.col] : undefined;
  const activeNodeInfo = activeKey ? snapshot?.nodeInfo?.get(activeKey) : null;

  const cellStatuses = [];
  if (activeCoord && cellVal !== undefined) {
    if (start.row === activeCoord.row && start.col === activeCoord.col) {
      cellStatuses.push({ label: 'Start (S)', bg: LAB_TOKENS.start, color: '#FFFFFF' });
    }
    if (goal.row === activeCoord.row && goal.col === activeCoord.col) {
      cellStatuses.push({ label: 'Goal (G)', bg: LAB_TOKENS.goal, color: '#FFFFFF' });
    }
    if (cellVal === CELL_WALL) {
      cellStatuses.push({ label: 'Tường', bg: LAB_TOKENS.wall, color: '#FFFFFF' });
    }
    if (
      snapshot?.meetingPoint &&
      snapshot.meetingPoint.row === activeCoord.row &&
      snapshot.meetingPoint.col === activeCoord.col
    ) {
      cellStatuses.push({ label: 'Điểm gặp ★', bg: LAB_TOKENS.meeting, color: '#FFFFFF' });
    }
    if (pathSet.has(activeKey)) {
      cellStatuses.push({ label: 'Path', bg: LAB_TOKENS.pathFill, color: LAB_TOKENS.ink });
    }
    if (snapshot?.forwardClosedSet?.has(activeKey)) {
      cellStatuses.push({
        label: isBidirectional ? 'Forward Closed' : 'Closed',
        bg: LAB_TOKENS.forward,
        color: '#FFFFFF'
      });
    } else if (snapshot?.forwardOpenSet?.has(activeKey)) {
      cellStatuses.push({
        label: isBidirectional ? 'Forward Open' : 'Open',
        bg: LAB_TOKENS.forwardOpen,
        color: LAB_TOKENS.forwardBorder
      });
    }
    if (snapshot?.backwardClosedSet?.has(activeKey)) {
      cellStatuses.push({
        label: 'Backward Closed',
        bg: LAB_TOKENS.backward,
        color: '#FFFFFF'
      });
    } else if (snapshot?.backwardOpenSet?.has(activeKey)) {
      cellStatuses.push({
        label: 'Backward Open',
        bg: LAB_TOKENS.backwardOpen,
        color: LAB_TOKENS.backwardBorder
      });
    }
    if (cellStatuses.length === 0) {
      cellStatuses.push({ label: 'Ô trống', bg: LAB_TOKENS.surfaceSubtle, color: LAB_TOKENS.inkMuted });
    }
  }

  const popped = snapshot?.poppedNode;
  const evaluations = snapshot?.evaluations || [];
  const stepMessage =
    snapshot?.activeStep?.message ||
    (totalSteps > 0
      ? 'Đang xem trạng thái bước hiện tại.'
      : 'Nhấn Chạy để xem StepEvent, Relaxation và Priority Queue tại từng bước.');

  return (
    <Box
      component="aside"
      aria-label="Bảng soi thuật toán từng bước"
      sx={{
        width: { xs: '100%', md: 390, xl: 420 },
        flexShrink: 0,
        borderLeft: { md: `1px solid ${LAB_TOKENS.border}` },
        borderTop: { xs: `1px solid ${LAB_TOKENS.border}`, md: 'none' },
        bgcolor: LAB_TOKENS.surface,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        maxHeight: { xs: 420, md: '100%' }
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          px: 1.75,
          py: 1,
          bgcolor: LAB_TOKENS.surfaceSubtle,
          borderBottom: `1px solid ${LAB_TOKENS.border}`,
          flexShrink: 0
        }}
      >
        <Stack direction="row" spacing={1} alignItems="baseline">
          <Typography
            variant="subtitle1"
            sx={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: 15.5, color: LAB_TOKENS.ink }}
          >
            Soi thuật toán
          </Typography>
          {totalSteps > 0 && (
            <Typography
              variant="caption"
              className="mono-nums"
              sx={{ fontFamily: MONO_FONT, fontSize: 11.5, color: LAB_TOKENS.accentDark, fontWeight: 600 }}
            >
              Bước {currentStep + 1}/{totalSteps}
            </Typography>
          )}
        </Stack>

        <Button
          size="small"
          variant="outlined"
          aria-label="Đóng bảng soi thuật toán"
          onClick={onClose}
          sx={{
            minWidth: 0,
            px: 1,
            py: 0.2,
            fontSize: 12,
            borderColor: LAB_TOKENS.borderStrong,
            color: LAB_TOKENS.ink
          }}
        >
          Đóng
        </Button>
      </Stack>

      {/* Scrollable Inspector Body */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 1.75 }}>
        <Stack spacing={1.75}>
          {/* 1. StepEvent.message */}
          <Box
            sx={{
              px: 1.25,
              py: 1,
              bgcolor: LAB_TOKENS.surfaceSubtle,
              border: `1px solid ${LAB_TOKENS.border}`,
              borderLeft: `3px solid ${LAB_TOKENS.accent}`,
              borderRadius: '3px'
            }}
          >
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                fontWeight: 700,
                fontSize: 10.5,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                color: LAB_TOKENS.accentDark,
                mb: 0.35
              }}
            >
              Diễn giải bước
            </Typography>
            <Typography variant="body2" sx={{ fontSize: 12.5, lineHeight: 1.45, color: LAB_TOKENS.ink }}>
              {stepMessage}
            </Typography>
            {isBidirectional && totalSteps > 0 && (
              <Stack
                direction="row"
                spacing={1.5}
                flexWrap="wrap"
                useFlexGap
                sx={{ mt: 0.75, pt: 0.65, borderTop: `1px solid ${LAB_TOKENS.border}` }}
              >
                <Typography variant="caption" className="mono-nums" sx={{ fontFamily: MONO_FONT, fontSize: 11 }}>
                  min f_F: <strong>{fmt(snapshot?.minFForward)}</strong>
                </Typography>
                <Typography variant="caption" className="mono-nums" sx={{ fontFamily: MONO_FONT, fontSize: 11 }}>
                  min f_B: <strong>{fmt(snapshot?.minFBackward)}</strong>
                </Typography>
                <Typography variant="caption" className="mono-nums" sx={{ fontFamily: MONO_FONT, fontSize: 11 }}>
                  μ: <strong>{fmt(snapshot?.mu)}</strong>
                </Typography>
              </Stack>
            )}
          </Box>

          {/* 2. Cell Inspector */}
          <Box
            sx={{
              border: `1px solid ${LAB_TOKENS.border}`,
              borderRadius: '3px',
              p: 1.25,
              bgcolor: LAB_TOKENS.surface
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: LAB_TOKENS.inkMuted
                  }}
                >
                  Chi tiết ô (Cell Inspector)
                </Typography>
                {pinnedCoord && (
                  <Chip
                    size="small"
                    label="Đã ghim"
                    sx={{
                      height: 18,
                      fontSize: 10,
                      bgcolor: LAB_TOKENS.ink,
                      color: '#FFFFFF'
                    }}
                  />
                )}
              </Stack>
              {pinnedCoord && (
                <Button
                  size="small"
                  onClick={onClearPin}
                  sx={{ minWidth: 0, px: 0.75, py: 0.1, fontSize: 11, color: LAB_TOKENS.accentDark }}
                >
                  Bỏ ghim
                </Button>
              )}
            </Stack>

            {!activeCoord ? (
              <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, display: 'block', lineHeight: 1.45 }}>
                Di chuột qua lưới hoặc chọn công cụ <strong>Soi ô</strong> (hoặc <code>Alt+Click</code>) để ghim và xem g, h, f, node cha.
              </Typography>
            ) : (
              <Stack spacing={0.85}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography
                    variant="body2"
                    className="mono-nums"
                    sx={{ fontFamily: MONO_FONT, fontWeight: 700, fontSize: 13, color: LAB_TOKENS.ink }}
                  >
                    ({activeCoord.row}, {activeCoord.col})
                  </Typography>
                  {cellStatuses.map((st) => (
                    <Box
                      key={st.label}
                      component="span"
                      sx={{
                        px: 0.65,
                        py: 0.15,
                        borderRadius: '2px',
                        fontSize: 10.5,
                        fontWeight: 600,
                        bgcolor: st.bg,
                        color: st.color
                      }}
                    >
                      {st.label}
                    </Box>
                  ))}
                </Stack>

                {!activeNodeInfo ? (
                  <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle }}>
                    Chưa có dữ liệu g, h, f tại bước này.
                  </Typography>
                ) : (
                  <Stack spacing={0.5}>
                    {activeNodeInfo.forward && (
                      <Box
                        sx={{
                          px: 1,
                          py: 0.6,
                          borderRadius: '2px',
                          bgcolor: LAB_TOKENS.surfaceSubtle,
                          borderLeft: `2px solid ${LAB_TOKENS.forward}`
                        }}
                      >
                        <Typography
                          variant="caption"
                          className="mono-nums"
                          sx={{ fontFamily: MONO_FONT, fontSize: 11.5, color: LAB_TOKENS.ink, display: 'block' }}
                        >
                          {isBidirectional ? 'F · ' : ''}g={fmt(activeNodeInfo.forward.g)} · h={fmt(activeNodeInfo.forward.h)} · <strong>f={fmt(activeNodeInfo.forward.f)}</strong>
                        </Typography>
                        <Typography
                          variant="caption"
                          className="mono-nums"
                          sx={{ fontFamily: MONO_FONT, fontSize: 11, color: LAB_TOKENS.inkMuted }}
                        >
                          Parent: {fmtParent(activeNodeInfo.forward)}
                        </Typography>
                      </Box>
                    )}

                    {activeNodeInfo.backward && (
                      <Box
                        sx={{
                          px: 1,
                          py: 0.6,
                          borderRadius: '2px',
                          bgcolor: LAB_TOKENS.surfaceSubtle,
                          borderLeft: `2px solid ${LAB_TOKENS.backward}`
                        }}
                      >
                        <Typography
                          variant="caption"
                          className="mono-nums"
                          sx={{ fontFamily: MONO_FONT, fontSize: 11.5, color: LAB_TOKENS.ink, display: 'block' }}
                        >
                          B · g={fmt(activeNodeInfo.backward.g)} · h={fmt(activeNodeInfo.backward.h)} · <strong>f={fmt(activeNodeInfo.backward.f)}</strong>
                        </Typography>
                        <Typography
                          variant="caption"
                          className="mono-nums"
                          sx={{ fontFamily: MONO_FONT, fontSize: 11, color: LAB_TOKENS.inkMuted }}
                        >
                          Parent: {fmtParent(activeNodeInfo.backward)}
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                )}
              </Stack>
            )}
          </Box>

          <Divider sx={{ borderColor: LAB_TOKENS.border }} />

          {/* 3. Relaxation Attempts Log */}
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: LAB_TOKENS.inkMuted
                }}
              >
                Nhật ký xét lân cận ({evaluations.length})
              </Typography>
              {popped && (
                <Typography
                  variant="caption"
                  className="mono-nums"
                  sx={{ fontFamily: MONO_FONT, fontSize: 11, color: LAB_TOKENS.inkMuted }}
                >
                  Pop ({popped.row}, {popped.col}) · f={fmt(popped.f)}
                </Typography>
              )}
            </Stack>

            {evaluations.length === 0 ? (
              <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, display: 'block' }}>
                Chưa có phép xét lân cận ở bước này.
              </Typography>
            ) : (
              <Stack spacing={0.6}>
                {evaluations.map((ev, idx) => {
                  const badge = getOutcomeBadge(ev.outcome);
                  return (
                    <Box
                      key={`${ev.row}-${ev.col}-${idx}`}
                      onClick={() => onPinCoord({ row: ev.row, col: ev.col })}
                      sx={{
                        px: 1,
                        py: 0.7,
                        borderRadius: '3px',
                        border: `1px solid ${LAB_TOKENS.border}`,
                        bgcolor: LAB_TOKENS.surface,
                        cursor: 'pointer',
                        transition: 'background-color 120ms ease',
                        '&:hover': { bgcolor: LAB_TOKENS.surfaceSubtle }
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                        <Typography
                          variant="caption"
                          className="mono-nums"
                          sx={{ fontFamily: MONO_FONT, fontWeight: 700, fontSize: 12, color: LAB_TOKENS.ink }}
                        >
                          ({ev.row}, {ev.col})
                        </Typography>
                        <Box
                          component="span"
                          sx={{
                            px: 0.65,
                            py: 0.12,
                            borderRadius: '2px',
                            fontSize: 10,
                            fontWeight: 700,
                            bgcolor: badge.bg,
                            color: badge.color
                          }}
                        >
                          {badge.label}
                        </Box>
                      </Stack>
                      <Typography
                        variant="caption"
                        className="mono-nums"
                        sx={{ display: 'block', mt: 0.3, fontFamily: MONO_FONT, fontSize: 11, color: LAB_TOKENS.inkMuted }}
                      >
                        cạnh +{fmt(ev.edgeCost)} · g: {fmt(ev.prevG)} → {fmt(ev.tentativeG)} · f={fmt(ev.f)}
                      </Typography>
                      {ev.reason && (
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.2, fontSize: 11, color: LAB_TOKENS.inkSubtle }}>
                          {ev.reason}
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Box>

          <Divider sx={{ borderColor: LAB_TOKENS.border }} />

          {/* 4. Priority Queue (Open Set) */}
          <Box>
            {isBidirectional ? (
              <Stack spacing={1}>
                <Tabs
                  value={pqTab}
                  onChange={(_, val) => setPqTab(val)}
                  variant="fullWidth"
                  sx={{
                    minHeight: 32,
                    borderBottom: `1px solid ${LAB_TOKENS.border}`,
                    '& .MuiTab-root': { minHeight: 32, py: 0.5, fontSize: 12 }
                  }}
                >
                  <Tab
                    value="FORWARD"
                    label={`PQ Forward (${snapshot?.pqForward?.length || 0})`}
                  />
                  <Tab
                    value="BACKWARD"
                    label={`PQ Backward (${snapshot?.pqBackward?.length || 0})`}
                  />
                </Tabs>
                {pqTab === 'FORWARD' ? (
                  <PriorityQueueTable
                    title="PQ_Forward (Start → Goal)"
                    accentColor={LAB_TOKENS.forward}
                    entries={snapshot?.pqForward || []}
                    algorithm={algorithm}
                    emptyLabel="PQ Forward đang rỗng."
                    onPinCoord={onPinCoord}
                  />
                ) : (
                  <PriorityQueueTable
                    title="PQ_Backward (Goal → Start)"
                    accentColor={LAB_TOKENS.backward}
                    entries={snapshot?.pqBackward || []}
                    algorithm={algorithm}
                    emptyLabel="PQ Backward đang rỗng."
                    onPinCoord={onPinCoord}
                  />
                )}
              </Stack>
            ) : (
              <PriorityQueueTable
                title="Priority Queue — Open Set"
                accentColor={LAB_TOKENS.forward}
                entries={snapshot?.pqForward || []}
                algorithm={algorithm}
                emptyLabel="Hàng đợi ưu tiên đang rỗng."
                onPinCoord={onPinCoord}
              />
            )}
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
