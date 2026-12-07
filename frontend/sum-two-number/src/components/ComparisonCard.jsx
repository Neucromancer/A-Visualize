import React, { useMemo } from 'react';
import {
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { LAB_TOKENS, MONO_FONT, SERIF_FONT } from '../theme/labTheme';
import { buildComparisonAnalysis, formatSideDisplayName } from '../utils/compareMetrics';

function getInsightStyles(tone) {
  if (tone === 'accent') {
    return {
      bgcolor: LAB_TOKENS.accentSoft,
      borderColor: LAB_TOKENS.accentSoftBorder,
      borderLeftColor: LAB_TOKENS.accent,
      titleColor: LAB_TOKENS.accentDark,
      detailColor: LAB_TOKENS.inkMuted
    };
  }
  if (tone === 'warning') {
    return {
      bgcolor: LAB_TOKENS.warnBg,
      borderColor: LAB_TOKENS.overlapOpenBorder,
      borderLeftColor: LAB_TOKENS.overlap,
      titleColor: LAB_TOKENS.warnText,
      detailColor: LAB_TOKENS.inkMuted
    };
  }
  return {
    bgcolor: LAB_TOKENS.surfaceSubtle,
    borderColor: LAB_TOKENS.border,
    borderLeftColor: LAB_TOKENS.borderStrong,
    titleColor: LAB_TOKENS.ink,
    detailColor: LAB_TOKENS.inkMuted
  };
}

function renderMetricCellValue(row, sideKey) {
  const isSideA = sideKey === 'A';
  const value = isSideA ? row.valueA : row.valueB;
  const isWinner = row.winner === sideKey;

  if (row.key === 'optimalGuaranteed') {
    const ok = isSideA ? row.rawA : row.rawB;
    return (
      <Box
        component="span"
        sx={{
          display: 'inline-block',
          px: 0.85,
          py: 0.2,
          borderRadius: '2px',
          fontFamily: MONO_FONT,
          fontSize: 11.5,
          fontWeight: 700,
          bgcolor: ok ? LAB_TOKENS.successBg : LAB_TOKENS.warnBg,
          color: ok ? LAB_TOKENS.successText : LAB_TOKENS.warnText,
          border: `1px solid ${ok ? LAB_TOKENS.successBorder : LAB_TOKENS.overlapOpenBorder}`
        }}
      >
        {value}
      </Box>
    );
  }

  return (
    <Typography
      component="span"
      className="mono-nums"
      sx={{
        fontFamily: MONO_FONT,
        fontSize: 13,
        fontWeight: isWinner ? 700 : 500,
        color: isWinner ? LAB_TOKENS.accentDark : LAB_TOKENS.ink
      }}
    >
      {value}
    </Typography>
  );
}

export default function ComparisonCard({ compareResult, isAnimating, configA, configB }) {
  const analysis = useMemo(
    () => buildComparisonAnalysis(compareResult?.first, compareResult?.second),
    [compareResult]
  );

  const previewLabelA = formatSideDisplayName(configA, configB, 'A');
  const previewLabelB = formatSideDisplayName(configB, configA, 'B');

  return (
    <Paper
      component="section"
      aria-label="Bảng đối chiếu hiệu năng thuật toán"
      sx={{
        border: `1px solid ${LAB_TOKENS.border}`,
        borderRadius: '3px',
        bgcolor: LAB_TOKENS.surface,
        overflow: 'hidden'
      }}
    >
      {/* Header strip */}
      <Box
        sx={{
          px: { xs: 1.5, md: 2 },
          py: 1,
          bgcolor: LAB_TOKENS.surfaceSubtle,
          borderBottom: `1px solid ${LAB_TOKENS.border}`
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography
              variant="subtitle1"
              sx={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 15.5,
                color: LAB_TOKENS.ink,
                lineHeight: 1.25
              }}
            >
              Bảng 1. Đối chiếu hiệu năng thuật toán
            </Typography>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Chip
                size="small"
                label={`A · ${analysis ? analysis.labelA : previewLabelA}`}
                sx={{
                  height: 22,
                  fontSize: 11.5,
                  fontFamily: MONO_FONT,
                  bgcolor: LAB_TOKENS.accentSoft,
                  color: LAB_TOKENS.accentDark,
                  border: `1px solid ${LAB_TOKENS.accentSoftBorder}`
                }}
              />
              <Typography variant="caption" sx={{ color: LAB_TOKENS.inkSubtle, fontWeight: 600 }}>
                vs
              </Typography>
              <Chip
                size="small"
                label={`B · ${analysis ? analysis.labelB : previewLabelB}`}
                sx={{
                  height: 22,
                  fontSize: 11.5,
                  fontFamily: MONO_FONT,
                  bgcolor: LAB_TOKENS.warnBg,
                  color: LAB_TOKENS.warnText,
                  border: `1px solid ${LAB_TOKENS.overlapOpenBorder}`
                }}
              />
            </Stack>
          </Stack>

          {analysis && (
            <Chip
              size="small"
              label={isAnimating ? 'Đang mô phỏng...' : 'Hoàn tất đối chiếu'}
              sx={{
                height: 22,
                fontSize: 11.5,
                bgcolor: isAnimating ? LAB_TOKENS.accentSoft : LAB_TOKENS.successBg,
                color: isAnimating ? LAB_TOKENS.accentDark : LAB_TOKENS.successText,
                border: `1px solid ${isAnimating ? LAB_TOKENS.accentSoftBorder : LAB_TOKENS.successBorder}`
              }}
            />
          )}
        </Stack>
      </Box>

      {!analysis ? (
        <Box sx={{ px: { xs: 1.5, md: 2 }, py: 2 }}>
          <Typography variant="body2" sx={{ color: LAB_TOKENS.inkMuted, fontSize: 13 }}>
            Chọn cấu hình độc lập cho <strong>Thuật toán A</strong> và <strong>Thuật toán B</strong> ở
            hai bản đồ phía trên, sau đó nhấn <strong>So sánh</strong> để chạy đồng thời qua{' '}
            <code>/api/pathfinding/compare</code> và xem bảng đối chiếu phần trăm chênh lệch tại đây.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ p: { xs: 1.5, md: 2 } }}>
          {/* Highlighted percentage & trade-off insights */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(auto-fit, minmax(260px, 1fr))' },
              gap: 1.25,
              mb: 1.75
            }}
          >
            {analysis.insights.map((insight) => {
              const style = getInsightStyles(insight.tone);
              return (
                <Box
                  key={insight.id}
                  sx={{
                    px: 1.5,
                    py: 1,
                    borderRadius: '3px',
                    bgcolor: style.bgcolor,
                    border: `1px solid ${style.borderColor}`,
                    borderLeft: `3px solid ${style.borderLeftColor}`
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      fontSize: 12.5,
                      color: style.titleColor,
                      lineHeight: 1.35
                    }}
                  >
                    {insight.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    className="mono-nums"
                    sx={{
                      display: 'block',
                      mt: 0.3,
                      fontSize: 11.5,
                      color: style.detailColor
                    }}
                  >
                    {insight.detail}
                  </Typography>
                </Box>
              );
            })}
          </Box>

          {/* Direct 6-metric comparison table */}
          <TableContainer
            sx={{
              border: `1px solid ${LAB_TOKENS.border}`,
              borderRadius: '3px'
            }}
          >
            <Table size="small" aria-label="Chi tiết chỉ số so sánh A và B">
              <TableHead>
                <TableRow sx={{ bgcolor: LAB_TOKENS.surfaceSubtle }}>
                  <TableCell
                    sx={{
                      fontWeight: 700,
                      fontSize: 11.5,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: LAB_TOKENS.inkMuted,
                      borderBottom: `1px solid ${LAB_TOKENS.border}`
                    }}
                  >
                    Chỉ số
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      fontWeight: 700,
                      fontSize: 12,
                      color: LAB_TOKENS.accentDark,
                      borderBottom: `1px solid ${LAB_TOKENS.border}`
                    }}
                  >
                    A · {analysis.labelA}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      fontWeight: 700,
                      fontSize: 12,
                      color: LAB_TOKENS.warnText,
                      borderBottom: `1px solid ${LAB_TOKENS.border}`
                    }}
                  >
                    B · {analysis.labelB}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      fontWeight: 700,
                      fontSize: 11.5,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: LAB_TOKENS.inkMuted,
                      borderBottom: `1px solid ${LAB_TOKENS.border}`
                    }}
                  >
                    Chênh lệch
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {analysis.rows.map((row) => {
                  const isWinA = row.winner === 'A' && row.key !== 'optimalGuaranteed';
                  const isWinB = row.winner === 'B' && row.key !== 'optimalGuaranteed';
                  const deltaColor =
                    row.tone === 'warning'
                      ? LAB_TOKENS.warnText
                      : row.tone === 'positive'
                        ? LAB_TOKENS.accentDark
                        : LAB_TOKENS.inkMuted;

                  return (
                    <TableRow
                      key={row.key}
                      sx={{
                        '&:last-child td': { borderBottom: 0 },
                        '&:hover': { bgcolor: LAB_TOKENS.rowHover }
                      }}
                    >
                      <TableCell sx={{ borderBottom: `1px solid ${LAB_TOKENS.gridLine}`, py: 0.9 }}>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, fontSize: 12.5, color: LAB_TOKENS.ink }}
                        >
                          {row.label}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ display: 'block', fontSize: 11, color: LAB_TOKENS.inkSubtle }}
                        >
                          {row.sublabel}
                        </Typography>
                      </TableCell>

                      <TableCell
                        align="right"
                        sx={{
                          borderBottom: `1px solid ${LAB_TOKENS.gridLine}`,
                          bgcolor: isWinA ? LAB_TOKENS.accentSoft : 'transparent',
                          py: 0.9
                        }}
                      >
                        {renderMetricCellValue(row, 'A')}
                      </TableCell>

                      <TableCell
                        align="right"
                        sx={{
                          borderBottom: `1px solid ${LAB_TOKENS.gridLine}`,
                          bgcolor: isWinB ? LAB_TOKENS.accentSoft : 'transparent',
                          py: 0.9
                        }}
                      >
                        {renderMetricCellValue(row, 'B')}
                      </TableCell>

                      <TableCell
                        align="right"
                        sx={{ borderBottom: `1px solid ${LAB_TOKENS.gridLine}`, py: 0.9 }}
                      >
                        <Typography
                          component="span"
                          className="mono-nums"
                          sx={{
                            fontFamily: MONO_FONT,
                            fontSize: 12,
                            fontWeight: row.tone === 'neutral' ? 500 : 600,
                            color: deltaColor
                          }}
                        >
                          {row.deltaText}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Paper>
  );
}
