import React, { useEffect } from 'react';
import {
  Box,
  Button,
  ButtonGroup,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Stack,
  Typography
} from '@mui/material';
import { LAB_TOKENS, MONO_FONT } from '../theme/labTheme';

export const SPEED_OPTIONS = [
  { id: '0.05x', label: '0.05x (1200ms)', ms: 1200, stride: 1 },
  { id: '0.1x', label: '0.1x (600ms)', ms: 600, stride: 1 },
  { id: '0.25x', label: '0.25x (240ms)', ms: 240, stride: 1 },
  { id: '0.5x', label: '0.5x (120ms)', ms: 120, stride: 1 },
  { id: '1x', label: '1x (60ms)', ms: 60, stride: 1 },
  { id: '2x', label: '2x (30ms)', ms: 30, stride: 1 },
  { id: '4x', label: '4x (15ms)', ms: 15, stride: 2 }
];

export default function TimelineDock({
  maxSteps,
  currentStep,
  isPlaying,
  speedId,
  onTogglePlay,
  onStepChange,
  onChangeSpeed
}) {
  const hasTrace = maxSteps > 0;
  const lastIndex = Math.max(0, maxSteps - 1);

  useEffect(() => {
    if (!hasTrace) return undefined;
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      const tag = e.target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        e.target?.isContentEditable
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        onTogglePlay();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        onStepChange(Math.max(0, currentStep - 1));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        onStepChange(Math.min(lastIndex, currentStep + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasTrace, currentStep, lastIndex, onTogglePlay, onStepChange]);

  if (!hasTrace) {
    return null;
  }

  return (
    <Box
      sx={{
        px: { xs: 1.25, md: 2 },
        py: 0.75,
        bgcolor: LAB_TOKENS.surfaceSubtle,
        borderTop: `1px solid ${LAB_TOKENS.border}`,
        flexShrink: 0
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.25}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
      >
        {/* Transport buttons */}
        <ButtonGroup
          size="small"
          variant="outlined"
          sx={{
            flexShrink: 0,
            '& .MuiButton-outlined': {
              borderColor: LAB_TOKENS.borderStrong,
              color: LAB_TOKENS.ink,
              bgcolor: LAB_TOKENS.surface,
              fontSize: 12,
              px: 1,
              minWidth: 34,
              '&:hover': {
                bgcolor: LAB_TOKENS.surfaceMuted,
                borderColor: LAB_TOKENS.ink
              }
            }
          }}
        >
          <Button
            aria-label="Về đầu"
            title="Về đầu"
            disabled={currentStep <= 0}
            onClick={() => onStepChange(0)}
          >
            |&lt;
          </Button>
          <Button
            aria-label="Lùi 1 bước"
            title="Lùi 1 bước (Phím ←)"
            disabled={currentStep <= 0}
            onClick={() => onStepChange(Math.max(0, currentStep - 1))}
          >
            &lt;
          </Button>
          <Button
            variant="contained"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
            title="Phát / Tạm dừng (Phím Space)"
            sx={{
              minWidth: 86,
              fontSize: 12.5,
              bgcolor: isPlaying ? LAB_TOKENS.backward : LAB_TOKENS.accent,
              color: '#FFFFFF',
              '&:hover': {
                bgcolor: isPlaying ? LAB_TOKENS.backwardBorder : LAB_TOKENS.accentHover
              }
            }}
          >
            {isPlaying ? 'Tạm dừng' : 'Phát'}
          </Button>
          <Button
            aria-label="Tiến 1 bước"
            title="Tiến 1 bước (Phím →)"
            disabled={currentStep >= lastIndex}
            onClick={() => onStepChange(Math.min(lastIndex, currentStep + 1))}
          >
            &gt;
          </Button>
          <Button
            aria-label="Tới cuối"
            title="Tới cuối"
            disabled={currentStep >= lastIndex}
            onClick={() => onStepChange(lastIndex)}
          >
            &gt;|
          </Button>
        </ButtonGroup>

        {/* Scrubber slider */}
        <Box sx={{ flex: 1, px: { xs: 0.5, sm: 1.5 }, display: 'flex', alignItems: 'center' }}>
          <Slider
            size="small"
            aria-label="Tua bước thuật toán"
            min={0}
            max={lastIndex}
            value={Math.min(currentStep, lastIndex)}
            disabled={lastIndex <= 0}
            onChange={(_, val) => {
              if (typeof val === 'number') onStepChange(val);
            }}
            sx={{
              color: LAB_TOKENS.accent,
              py: 1
            }}
          />
        </Box>

        {/* Step counter + speed selector */}
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexShrink: 0 }}>
          <Typography
            variant="caption"
            className="mono-nums"
            sx={{
              fontFamily: MONO_FONT,
              fontSize: 12,
              fontWeight: 600,
              color: LAB_TOKENS.ink,
              minWidth: 112,
              textAlign: { xs: 'left', sm: 'right' }
            }}
          >
            Bước {currentStep + 1} / {maxSteps}
          </Typography>

          <FormControl size="small" sx={{ minWidth: 144 }}>
            <InputLabel
              id="timeline-speed-label"
              sx={{
                position: 'absolute',
                width: 1,
                height: 1,
                overflow: 'hidden',
                clip: 'rect(0 0 0 0)'
              }}
            >
              Tốc độ phát
            </InputLabel>
            <Select
              labelId="timeline-speed-label"
              value={speedId}
              onChange={(e) => onChangeSpeed(e.target.value)}
              sx={{
                fontFamily: MONO_FONT,
                fontSize: 12,
                bgcolor: LAB_TOKENS.surface,
                '& .MuiSelect-select': {
                  py: 0.45,
                  px: 1.1
                }
              }}
            >
              {SPEED_OPTIONS.map((opt) => (
                <MenuItem
                  key={opt.id}
                  value={opt.id}
                  sx={{ fontFamily: MONO_FONT, fontSize: 12 }}
                >
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Stack>
    </Box>
  );
}
