import React from 'react';
import {
  Box,
  Divider,
  FormControlLabel,
  Popover,
  Slider,
  Stack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { HEURISTICS } from '../types/pathfinding';
import { LAB_TOKENS, MONO_FONT, SERIF_FONT } from '../theme/labTheme';

export default function AlgorithmConfigPopover({
  anchorEl,
  open,
  onClose,
  algorithm,
  heuristic,
  onChangeHeuristic,
  directionMode,
  onChangeDirectionMode,
  preventCornerCutting,
  onChangePreventCornerCutting,
  weight,
  onChangeWeight,
  heuristicHint
}) {
  const isDijkstra = algorithm === 'DIJKSTRA';
  const isWeighted = algorithm === 'WEIGHTED_ASTAR';
  const isEightWay = directionMode === 'EIGHT_WAY';
  const recommendedHeuristic = isEightWay ? 'OCTILE' : 'MANHATTAN';
  const showInadmissibleWarning = isEightWay && !isDijkstra && heuristic === 'MANHATTAN';

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{
        paper: {
          elevation: 0,
          sx: {
            mt: 0.75,
            width: { xs: 320, sm: 380 },
            maxWidth: 'calc(100vw - 24px)',
            border: `1px solid ${LAB_TOKENS.borderStrong}`,
            borderRadius: '3px',
            bgcolor: LAB_TOKENS.surface,
            p: 2
          }
        }
      }}
    >
      <Stack spacing={1.5}>
        <Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontFamily: SERIF_FONT,
              fontWeight: 700,
              fontSize: 16,
              color: LAB_TOKENS.ink,
              lineHeight: 1.2
            }}
          >
            Cấu hình Thuật toán
          </Typography>
          <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, fontSize: 12 }}>
            Tinh chỉnh hướng di chuyển, hàm heuristic và trọng số tìm kiếm.
          </Typography>
        </Box>

        <Divider sx={{ borderColor: LAB_TOKENS.border }} />

        {/* Direction Mode */}
        <Box>
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              mb: 0.75,
              fontWeight: 600,
              fontSize: 11.5,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: LAB_TOKENS.inkMuted
            }}
          >
            Chế độ di chuyển
          </Typography>
          <ToggleButtonGroup
            fullWidth
            size="small"
            exclusive
            value={directionMode}
            onChange={(_, val) => {
              if (val) onChangeDirectionMode(val);
            }}
            aria-label="Chế độ di chuyển"
          >
            <ToggleButton value="FOUR_WAY" sx={{ py: 0.55, fontSize: 12.5 }}>
              4 hướng
            </ToggleButton>
            <ToggleButton value="EIGHT_WAY" sx={{ py: 0.55, fontSize: 12.5 }}>
              8 hướng (chéo)
            </ToggleButton>
          </ToggleButtonGroup>

          <FormControlLabel
            sx={{ mt: 0.75, ml: 0 }}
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
                Chặn cắt góc tường (Prevent Corner Cutting)
              </Typography>
            }
          />
        </Box>

        <Divider sx={{ borderColor: LAB_TOKENS.border }} />

        {/* Heuristic Selection */}
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                fontSize: 11.5,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: LAB_TOKENS.inkMuted
              }}
            >
              Hàm Heuristic h(n)
            </Typography>
            {isDijkstra && (
              <Typography
                variant="caption"
                className="mono-nums"
                sx={{ fontFamily: MONO_FONT, fontSize: 11, color: LAB_TOKENS.inkSubtle }}
              >
                Dijkstra cố định h(n) = 0
              </Typography>
            )}
          </Stack>

          <Stack spacing={0.6}>
            {HEURISTICS.map((item) => {
              const selected = !isDijkstra && heuristic === item.id;
              const isRecommended = item.id === recommendedHeuristic;

              return (
                <Box
                  key={item.id}
                  component="button"
                  type="button"
                  disabled={isDijkstra}
                  onClick={() => onChangeHeuristic(item.id)}
                  aria-pressed={selected}
                  sx={{
                    width: '100%',
                    textAlign: 'left',
                    px: 1.25,
                    py: 0.8,
                    borderRadius: '3px',
                    border: `1px solid ${selected ? LAB_TOKENS.accent : LAB_TOKENS.border}`,
                    borderLeft: selected
                      ? `3px solid ${LAB_TOKENS.accent}`
                      : `1px solid ${LAB_TOKENS.border}`,
                    bgcolor: selected ? LAB_TOKENS.accentSoft : LAB_TOKENS.surface,
                    cursor: isDijkstra ? 'not-allowed' : 'pointer',
                    opacity: isDijkstra ? 0.55 : 1,
                    transition: 'background-color 150ms ease, border-color 150ms ease',
                    '&:hover': isDijkstra
                      ? undefined
                      : {
                          bgcolor: selected ? LAB_TOKENS.accentSoft : LAB_TOKENS.surfaceSubtle,
                          borderColor: selected ? LAB_TOKENS.accent : LAB_TOKENS.borderStrong
                        }
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontSize: 13,
                          color: selected ? LAB_TOKENS.accentDark : LAB_TOKENS.ink
                        }}
                      >
                        {item.label}
                      </Typography>
                      {isRecommended && !isDijkstra && (
                        <Box
                          component="span"
                          sx={{
                            px: 0.6,
                            py: 0.1,
                            borderRadius: '2px',
                            fontSize: 10.5,
                            fontWeight: 600,
                            bgcolor: LAB_TOKENS.surfaceSubtle,
                            border: `1px solid ${LAB_TOKENS.border}`,
                            color: LAB_TOKENS.accentDark
                          }}
                        >
                          Gợi ý
                        </Box>
                      )}
                    </Stack>
                    <Typography
                      variant="caption"
                      className="mono-nums"
                      sx={{ fontFamily: MONO_FONT, fontSize: 11, color: LAB_TOKENS.inkMuted }}
                    >
                      {item.formula}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ display: 'block', fontSize: 11.5, color: LAB_TOKENS.inkSubtle, mt: 0.2 }}>
                    {item.note}
                  </Typography>
                </Box>
              );
            })}
          </Stack>

          {heuristicHint && !isDijkstra && !showInadmissibleWarning && (
            <Box
              sx={{
                mt: 1,
                px: 1.25,
                py: 0.75,
                borderRadius: '3px',
                bgcolor: LAB_TOKENS.accentSoft,
                border: `1px solid ${LAB_TOKENS.accentSoftBorder}`,
                borderLeft: `3px solid ${LAB_TOKENS.accent}`
              }}
            >
              <Typography variant="caption" sx={{ fontSize: 11.5, color: LAB_TOKENS.accentDark, fontWeight: 500 }}>
                {heuristicHint}
              </Typography>
            </Box>
          )}

          {showInadmissibleWarning && (
            <Box
              sx={{
                mt: 1,
                px: 1.25,
                py: 0.75,
                borderRadius: '3px',
                bgcolor: LAB_TOKENS.warnBg,
                border: `1px solid ${LAB_TOKENS.overlapOpenBorder}`,
                borderLeft: `3px solid ${LAB_TOKENS.overlap}`
              }}
            >
              <Typography variant="caption" sx={{ fontSize: 11.5, color: LAB_TOKENS.warnText, fontWeight: 500 }}>
                Lưu ý: Manhattan không còn admissible khi đi chéo 8 hướng (dễ vượt quá chi phí thực). Nên dùng Octile hoặc Euclidean.
              </Typography>
            </Box>
          )}
        </Box>

        {/* Weight Slider ONLY for Weighted A* */}
        {isWeighted && (
          <>
            <Divider sx={{ borderColor: LAB_TOKENS.border }} />
            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: 11.5,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: LAB_TOKENS.inkMuted
                  }}
                >
                  Trọng số w (Weighted A*)
                </Typography>
                <Typography
                  variant="body2"
                  className="mono-nums"
                  sx={{
                    fontFamily: MONO_FONT,
                    fontWeight: 700,
                    fontSize: 12.5,
                    color: LAB_TOKENS.accentDark
                  }}
                >
                  w = {Number(weight).toFixed(1)}
                </Typography>
              </Stack>
              <Slider
                size="small"
                aria-label="Trọng số w"
                value={weight}
                min={1.0}
                max={5.0}
                step={0.1}
                marks={[
                  { value: 1.0, label: '1.0' },
                  { value: 2.0, label: '2.0' },
                  { value: 3.5, label: '3.5' },
                  { value: 5.0, label: '5.0' }
                ]}
                onChange={(_, val) => {
                  if (typeof val === 'number') onChangeWeight(val);
                }}
                sx={{
                  color: LAB_TOKENS.accent,
                  '& .MuiSlider-markLabel': {
                    fontFamily: MONO_FONT,
                    fontSize: 10.5,
                    color: LAB_TOKENS.inkSubtle
                  }
                }}
              />
            </Box>
          </>
        )}
      </Stack>
    </Popover>
  );
}
