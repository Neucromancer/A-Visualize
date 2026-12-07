import { createTheme } from '@mui/material/styles';

export const SERIF_FONT = "'Source Serif 4', Georgia, 'Times New Roman', serif";
export const SANS_FONT = "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
export const MONO_FONT = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

export const LIGHT_TOKENS = {
  bg: '#F6F4EE',
  surface: '#FCFBF8',
  surfaceSubtle: '#F1EDE4',
  surfaceMuted: '#E7E1D4',
  rowHover: '#F8F6F0',
  border: '#D8D1C3',
  borderStrong: '#A9A08E',
  gridLine: '#E3DDD0',
  ink: '#1C1B18',
  inkHover: '#2E2C27',
  inkMuted: '#524E46',
  inkSubtle: '#6F6A60',

  accent: '#0F6B75',
  accentDark: '#0A4E56',
  accentHover: '#0A4E56',
  accentSoft: '#E8F3F4',
  accentSoftBorder: '#9ECAD0',

  // Scientific Print algorithmic state colors (zero violet)
  forward: '#0F6B75',
  forwardOpen: '#D2EAEB',
  forwardBorder: '#0A4E56',
  forwardOpenBorder: '#84C4CA',

  backward: '#B83B32',
  backwardOpen: '#F6D7D4',
  backwardBorder: '#8D2821',
  backwardOpenBorder: '#E2A19B',

  overlap: '#B45309',
  overlapOpen: '#FDE68A',
  overlapBorder: '#92400E',
  overlapOpenBorder: '#F59E0B',

  wall: '#1C1B18',
  wallBorder: '#11100E',

  start: '#1E7A4C',
  startBorder: '#145635',
  goal: '#9F2B24',
  goalBorder: '#741B16',
  meeting: '#B45309',
  meetingBorder: '#78350F',

  pathFill: '#EAB308',
  pathBorder: '#A16207',
  pathStroke: '#1C1B18',
  pathText: '#1C1B18',

  nextTopBorder: '#0F6B75',
  pushBg: '#D2EAEB',
  pushText: '#0A4E56',
  relaxBg: '#FEF3C7',
  relaxText: '#92400E',
  skipBg: '#EFECE4',
  skipText: '#524E46',
  warnBg: '#FEF3C7',
  warnText: '#92400E',

  successBg: '#E6F4EC',
  successText: '#145635',
  successBorder: '#A7D7BA'
};

export const DARK_TOKENS = {
  bg: '#111417',
  surface: '#181C20',
  surfaceSubtle: '#20262C',
  surfaceMuted: '#2A3138',
  rowHover: '#22282F',
  border: '#313942',
  borderStrong: '#4A5563',
  gridLine: '#262D35',
  ink: '#EDEAE2',
  inkHover: '#D8D3C8',
  inkMuted: '#B5B0A4',
  inkSubtle: '#8E8A80',

  accent: '#188894',
  accentDark: '#63CCD6',
  accentHover: '#126A74',
  accentSoft: '#153237',
  accentSoftBorder: '#28666E',

  // High-contrast Scientific Print palette on dark archival slate (zero violet)
  forward: '#1B8A96',
  forwardOpen: '#153D43',
  forwardBorder: '#7ED8E0',
  forwardOpenBorder: '#2B747E',

  backward: '#D45248',
  backwardOpen: '#47211F',
  backwardBorder: '#F2A49E',
  backwardOpenBorder: '#8E3E38',

  overlap: '#D97706',
  overlapOpen: '#4A3310',
  overlapBorder: '#FCD34D',
  overlapOpenBorder: '#B45309',

  wall: '#3B434D',
  wallBorder: '#525C68',

  start: '#229A5E',
  startBorder: '#176E42',
  goal: '#C83E35',
  goalBorder: '#8F2720',
  meeting: '#D97706',
  meetingBorder: '#92400E',

  pathFill: '#FACC15',
  pathBorder: '#CA8A04',
  pathStroke: '#111417',
  pathText: '#111417',

  nextTopBorder: '#5CC4CE',
  pushBg: '#153D43',
  pushText: '#84DCE4',
  relaxBg: '#45300F',
  relaxText: '#FCD34D',
  skipBg: '#262C33',
  skipText: '#B5B0A4',
  warnBg: '#422E0F',
  warnText: '#FCD34D',

  successBg: '#163325',
  successText: '#7CE0A8',
  successBorder: '#2A6947'
};

export const LAB_TOKENS = Object.keys(LIGHT_TOKENS).reduce((acc, key) => {
  acc[key] = `var(--lab-${key}, ${LIGHT_TOKENS[key]})`;
  return acc;
}, {});

export function createLabTheme(mode = 'light') {
  const isDark = mode === 'dark';
  const t = isDark ? DARK_TOKENS : LIGHT_TOKENS;

  return createTheme({
    palette: {
      mode: isDark ? 'dark' : 'light',
      primary: {
        main: t.accent,
        dark: t.accentHover,
        contrastText: '#FFFFFF'
      },
      secondary: {
        main: t.overlap,
        dark: t.overlapBorder,
        contrastText: '#FFFFFF'
      },
      error: {
        main: t.backward
      },
      warning: {
        main: t.overlap
      },
      success: {
        main: t.start
      },
      background: {
        default: t.bg,
        paper: t.surface
      },
      text: {
        primary: t.ink,
        secondary: t.inkMuted
      },
      divider: t.border
    },
    shape: {
      borderRadius: 3
    },
    typography: {
      fontFamily: SANS_FONT,
      h1: { fontFamily: SERIF_FONT, letterSpacing: '-0.02em' },
      h2: { fontFamily: SERIF_FONT, letterSpacing: '-0.02em' },
      h3: { fontFamily: SERIF_FONT, letterSpacing: '-0.015em' },
      h4: { fontFamily: SERIF_FONT, letterSpacing: '-0.015em' },
      button: {
        textTransform: 'none',
        fontWeight: 600
      }
    },
    components: {
      MuiPaper: {
        defaultProps: {
          elevation: 0
        },
        styleOverrides: {
          root: {
            backgroundImage: 'none'
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 3,
            boxShadow: 'none',
            transition: 'background-color 150ms ease, border-color 150ms ease, transform 120ms ease',
            '&:hover': {
              boxShadow: 'none'
            },
            '&:active': {
              transform: 'translateY(1px)'
            }
          }
        }
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            borderRadius: 3,
            color: t.inkMuted,
            borderColor: t.border,
            backgroundColor: t.surface,
            transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
            '&:hover': {
              backgroundColor: t.surfaceSubtle
            },
            '&.Mui-selected': {
              backgroundColor: t.ink,
              color: t.surface,
              borderColor: t.ink,
              '&:hover': {
                backgroundColor: t.inkHover
              }
            }
          }
        }
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 3,
            backgroundColor: t.surface,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: t.border
            }
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 3,
            fontWeight: 600
          }
        }
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600
          }
        }
      }
    }
  });
}

const labTheme = createLabTheme('light');

export default labTheme;
