import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography
} from '@mui/material';
import { LAB_TOKENS, SERIF_FONT } from '../theme/labTheme';

const SHORTCUT_GROUPS = [
  {
    title: 'Mô phỏng & Timeline',
    items: [
      { keys: ['Space'], desc: 'Phát hoặc tạm dừng mô phỏng từng bước' },
      { keys: ['←'], desc: 'Lùi lại 1 bước thuật toán' },
      { keys: ['→'], desc: 'Tiến tới 1 bước thuật toán' }
    ]
  },
  {
    title: 'Thao tác nhanh',
    items: [
      { keys: ['R'], desc: 'Chạy thuật toán (hoặc So sánh khi ở Compare Mode)' },
      { keys: ['C'], desc: 'Xóa vết chạy hiện tại, giữ nguyên tường và điểm S/G' },
      { keys: ['?'], desc: 'Mở hoặc đóng bảng hướng dẫn phím tắt này' },
      { keys: ['Esc'], desc: 'Đóng hộp thoại hoặc popover đang mở' }
    ]
  },
  {
    title: 'Tương tác chuột trên lưới',
    items: [
      { keys: ['Chuột trái'], desc: 'Vẽ / tẩy tường hoặc kéo thả trực tiếp Start (S) & Goal (G)' },
      { keys: ['Chuột phải'], desc: 'Tẩy tường nhanh (kể cả khi đang chọn công cụ Vẽ tường)' },
      { keys: ['Alt', '+', 'Click'], desc: 'Ghim ô để soi chi tiết g, h, f ở Chế độ đơn' }
    ]
  }
];

export default function ShortcutsModal({ open, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="shortcuts-modal-title"
      PaperProps={{
        elevation: 0,
        sx: {
          border: `1px solid ${LAB_TOKENS.borderStrong}`,
          borderRadius: '3px',
          bgcolor: LAB_TOKENS.surface,
          color: LAB_TOKENS.ink
        }
      }}
    >
      <DialogTitle
        id="shortcuts-modal-title"
        sx={{
          px: 2.25,
          py: 1.4,
          bgcolor: LAB_TOKENS.surfaceSubtle,
          borderBottom: `1px solid ${LAB_TOKENS.border}`
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography
              variant="h6"
              component="span"
              sx={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 17,
                color: LAB_TOKENS.ink,
                display: 'block',
                lineHeight: 1.25
              }}
            >
              Phím tắt &amp; Thao tác nhanh
            </Typography>
            <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, fontSize: 12 }}>
              Điều khiển nhanh tiến trình tìm đường và thao tác trực tiếp trên lưới.
            </Typography>
          </Box>
          <Button
            size="small"
            variant="outlined"
            onClick={onClose}
            sx={{
              minWidth: 0,
              px: 1.25,
              py: 0.3,
              fontSize: 12,
              borderColor: LAB_TOKENS.borderStrong,
              color: LAB_TOKENS.ink,
              bgcolor: LAB_TOKENS.surface
            }}
          >
            Đóng
          </Button>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ px: 2.25, py: 2 }}>
        <Stack spacing={1.75} divider={<Divider sx={{ borderColor: LAB_TOKENS.border }} />}>
          {SHORTCUT_GROUPS.map((group) => (
            <Box key={group.title}>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mb: 0.9,
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: LAB_TOKENS.accentDark
                }}
              >
                {group.title}
              </Typography>
              <Stack spacing={0.85}>
                {group.items.map((item) => (
                  <Stack
                    key={item.desc}
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Typography variant="body2" sx={{ fontSize: 12.5, color: LAB_TOKENS.inkMuted }}>
                      {item.desc}
                    </Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
                      {item.keys.map((k, idx) =>
                        k === '+' ? (
                          <Typography
                            key={`${item.desc}-${idx}`}
                            variant="caption"
                            sx={{ color: LAB_TOKENS.inkSubtle, fontSize: 11 }}
                          >
                            +
                          </Typography>
                        ) : (
                          <kbd key={`${item.desc}-${k}`}>{k}</kbd>
                        )
                      )}
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
