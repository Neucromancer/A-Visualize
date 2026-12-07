import React, { useRef } from 'react';
import {
  Box,
  Button,
  Divider,
  Popover,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { MAP_SIZES } from '../types/pathfinding';
import { LAB_TOKENS, MONO_FONT, SERIF_FONT } from '../theme/labTheme';

export default function MapBuilderPopover({
  anchorEl,
  open,
  onClose,
  rows,
  cols,
  presets,
  presetsLoading,
  presetsError,
  selectedPresetId,
  onSelectPreset,
  onRetryPresets,
  onChangeMapSize,
  onGenerateMaze,
  onGenerateRandom,
  onExportJson,
  onImportJson,
  importFeedback
}) {
  const activeSizeId = `${rows}x${cols}`;
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportJson) return;

    if (typeof file.text === 'function') {
      file.text().then((text) => onImportJson(text));
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onImportJson(reader.result);
        }
      };
      reader.readAsText(file);
    }
  };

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
            width: { xs: 330, sm: 410 },
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: '78vh',
            overflowY: 'auto',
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
            Tạo &amp; Quản lý Bản đồ
          </Typography>
          <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, fontSize: 12 }}>
            Đổi kích thước lưới, sinh bản đồ tự động hoặc chọn kịch bản mẫu.
          </Typography>
        </Box>

        <Divider sx={{ borderColor: LAB_TOKENS.border }} />

        {/* Map Dimensions */}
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
            Kích thước lưới
          </Typography>
          <ToggleButtonGroup
            fullWidth
            size="small"
            exclusive
            value={activeSizeId}
            onChange={(_, val) => {
              if (!val) return;
              const sizeObj = MAP_SIZES.find((s) => s.id === val);
              if (sizeObj) onChangeMapSize(sizeObj.rows, sizeObj.cols);
            }}
            aria-label="Kích thước lưới"
          >
            {MAP_SIZES.map((sz) => (
              <ToggleButton key={sz.id} value={sz.id} sx={{ py: 0.55, fontSize: 12 }}>
                <Stack direction="row" spacing={0.5} alignItems="baseline">
                  <span>{sz.label}</span>
                  <Typography
                    component="span"
                    className="mono-nums"
                    sx={{ fontFamily: MONO_FONT, fontSize: 10.5, opacity: 0.85 }}
                  >
                    {sz.dims}
                  </Typography>
                </Stack>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        {/* Procedural Generators */}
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
            Sinh tự động
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              size="small"
              variant="outlined"
              onClick={onGenerateMaze}
              sx={{
                py: 0.65,
                fontSize: 12.5,
                borderColor: LAB_TOKENS.borderStrong,
                color: LAB_TOKENS.ink,
                bgcolor: LAB_TOKENS.surface,
                '&:hover': {
                  bgcolor: LAB_TOKENS.surfaceSubtle,
                  borderColor: LAB_TOKENS.ink
                }
              }}
            >
              Sinh mê cung
            </Button>
            <Button
              fullWidth
              size="small"
              variant="outlined"
              onClick={onGenerateRandom}
              sx={{
                py: 0.65,
                fontSize: 12.5,
                borderColor: LAB_TOKENS.borderStrong,
                color: LAB_TOKENS.ink,
                bgcolor: LAB_TOKENS.surface,
                '&:hover': {
                  bgcolor: LAB_TOKENS.surfaceSubtle,
                  borderColor: LAB_TOKENS.ink
                }
              }}
            >
              Vật cản ngẫu nhiên
            </Button>
          </Stack>
        </Box>

        {/* Save & Share JSON */}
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
            Lưu &amp; Chia sẻ JSON
          </Typography>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            data-testid="import-map-json-input"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              size="small"
              variant="outlined"
              onClick={onExportJson}
              sx={{
                py: 0.65,
                fontSize: 12.5,
                borderColor: LAB_TOKENS.borderStrong,
                color: LAB_TOKENS.ink,
                bgcolor: LAB_TOKENS.surface,
                '&:hover': {
                  bgcolor: LAB_TOKENS.surfaceSubtle,
                  borderColor: LAB_TOKENS.ink
                }
              }}
            >
              Xuất JSON
            </Button>
            <Button
              fullWidth
              size="small"
              variant="outlined"
              onClick={() => fileInputRef.current?.click()}
              sx={{
                py: 0.65,
                fontSize: 12.5,
                borderColor: LAB_TOKENS.borderStrong,
                color: LAB_TOKENS.ink,
                bgcolor: LAB_TOKENS.surface,
                '&:hover': {
                  bgcolor: LAB_TOKENS.surfaceSubtle,
                  borderColor: LAB_TOKENS.ink
                }
              }}
            >
              Nhập JSON
            </Button>
          </Stack>

          {importFeedback && (
            <Box
              sx={{
                mt: 0.85,
                px: 1.15,
                py: 0.65,
                borderRadius: '3px',
                bgcolor:
                  importFeedback.type === 'error'
                    ? LAB_TOKENS.backwardOpen
                    : LAB_TOKENS.successBg,
                border: `1px solid ${
                  importFeedback.type === 'error'
                    ? LAB_TOKENS.backwardOpenBorder
                    : LAB_TOKENS.successBorder
                }`,
                borderLeft: `3px solid ${
                  importFeedback.type === 'error' ? LAB_TOKENS.backward : LAB_TOKENS.start
                }`
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontSize: 11.5,
                  fontWeight: 500,
                  color:
                    importFeedback.type === 'error'
                      ? LAB_TOKENS.backwardBorder
                      : LAB_TOKENS.successText
                }}
              >
                {importFeedback.message}
              </Typography>
            </Box>
          )}
        </Box>

        <Divider sx={{ borderColor: LAB_TOKENS.border }} />

        {/* Preset Maps from /api/pathfinding/presets */}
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
              Bản đồ mẫu (Presets)
            </Typography>
            <Typography
              variant="caption"
              className="mono-nums"
              sx={{ fontFamily: MONO_FONT, fontSize: 10.5, color: LAB_TOKENS.inkSubtle }}
            >
              /api/pathfinding/presets
            </Typography>
          </Stack>

          {presetsLoading && (
            <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, display: 'block', py: 1 }}>
              Đang tải danh sách bản đồ mẫu...
            </Typography>
          )}

          {!presetsLoading && presetsError && (
            <Box
              sx={{
                p: 1.25,
                borderRadius: '3px',
                bgcolor: LAB_TOKENS.surfaceSubtle,
                border: `1px solid ${LAB_TOKENS.border}`
              }}
            >
              <Typography variant="caption" sx={{ display: 'block', color: LAB_TOKENS.inkMuted, mb: 0.75 }}>
                {presetsError}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                onClick={onRetryPresets}
                sx={{
                  px: 1.25,
                  py: 0.25,
                  fontSize: 12,
                  borderColor: LAB_TOKENS.borderStrong,
                  color: LAB_TOKENS.ink
                }}
              >
                Thử lại
              </Button>
            </Box>
          )}

          {!presetsLoading && !presetsError && presets.length === 0 && (
            <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, display: 'block', py: 1 }}>
              Chưa có bản đồ mẫu từ máy chủ.
            </Typography>
          )}

          {!presetsLoading && presets.length > 0 && (
            <Stack spacing={0.75}>
              {presets.map((preset) => {
                const selected = selectedPresetId === preset.id;
                return (
                  <Box
                    key={preset.id}
                    component="button"
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    aria-pressed={selected}
                    sx={{
                      width: '100%',
                      textAlign: 'left',
                      px: 1.25,
                      py: 0.9,
                      borderRadius: '3px',
                      border: `1px solid ${selected ? LAB_TOKENS.accent : LAB_TOKENS.border}`,
                      borderLeft: selected
                        ? `3px solid ${LAB_TOKENS.accent}`
                        : `1px solid ${LAB_TOKENS.border}`,
                      bgcolor: selected ? LAB_TOKENS.accentSoft : LAB_TOKENS.surface,
                      cursor: 'pointer',
                      transition: 'background-color 150ms ease, border-color 150ms ease',
                      '&:hover': {
                        bgcolor: selected ? LAB_TOKENS.accentSoft : LAB_TOKENS.surfaceSubtle,
                        borderColor: selected ? LAB_TOKENS.accent : LAB_TOKENS.borderStrong
                      }
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontSize: 13,
                          color: selected ? LAB_TOKENS.accentDark : LAB_TOKENS.ink
                        }}
                      >
                        {preset.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        className="mono-nums"
                        sx={{
                          fontFamily: MONO_FONT,
                          fontSize: 11,
                          px: 0.6,
                          py: 0.1,
                          borderRadius: '2px',
                          bgcolor: LAB_TOKENS.surfaceSubtle,
                          border: `1px solid ${LAB_TOKENS.border}`,
                          color: LAB_TOKENS.inkMuted
                        }}
                      >
                        {preset.rows}×{preset.cols}
                      </Typography>
                    </Stack>
                    {preset.description && (
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          mt: 0.35,
                          fontSize: 11.5,
                          lineHeight: 1.4,
                          color: LAB_TOKENS.inkMuted
                        }}
                      >
                        {preset.description}
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      </Stack>
    </Popover>
  );
}
