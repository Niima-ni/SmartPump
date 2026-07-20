import { createTheme } from '@mui/material/styles'

export const couleurs = {
  petalFrost: '#eccbd9',
  aliceBlue: '#e1eff6',
  skyBlue: '#97d2fb',
  babyBlueIce: '#83bcff',
  aquamarine: '#80ffe8',

  blanc: '#ffffff',
  texteSombre: '#24324a',
  texteClair: '#f8fbff',
  texteSecondaire: '#64748b',

  fondClair: '#f4f9fc',
  fondSombre: '#101827',
  carteSombre: '#18243a',
} as const

export const couleursInterface = {
  primaire: couleurs.babyBlueIce,
  primaireClaire: couleurs.skyBlue,
  primaireFoncee: '#568fcf',

  secondaire: couleurs.petalFrost,
  secondaireClaire: '#f6dde7',
  secondaireFoncee: '#d59bb3',

  information: couleurs.skyBlue,
  alerte: couleurs.petalFrost,
  succes: couleurs.aquamarine,

  fondClair: couleurs.fondClair,
  fondSombre: couleurs.fondSombre,
  carteSombre: couleurs.carteSombre,

  degradeMenu: `linear-gradient(
    180deg,
    #568fcf 0%,
    ${couleurs.babyBlueIce} 48%,
    ${couleurs.skyBlue} 100%
  )`,

  degradeAccueil: `linear-gradient(
    125deg,
    #568fcf 0%,
    ${couleurs.babyBlueIce} 52%,
    ${couleurs.aquamarine} 100%
  )`,

  degradeBouton: `linear-gradient(
    135deg,
    ${couleurs.petalFrost} 0%,
    ${couleurs.aquamarine} 100%
  )`,

  degradeGraphique: `linear-gradient(
    180deg,
    ${couleurs.aquamarine} 0%,
    ${couleurs.babyBlueIce} 100%
  )`,
} as const

export function creerThemeSmartPump(modeSombre: boolean) {
  return createTheme({
    palette: {
      mode: modeSombre ? 'dark' : 'light',

      primary: {
        main: couleursInterface.primaire,
        light: couleursInterface.primaireClaire,
        dark: couleursInterface.primaireFoncee,
        contrastText: couleurs.texteSombre,
      },

      secondary: {
        main: couleursInterface.secondaire,
        light: couleursInterface.secondaireClaire,
        dark: couleursInterface.secondaireFoncee,
        contrastText: couleurs.texteSombre,
      },

      info: {
        main: couleursInterface.information,
      },

      warning: {
        main: couleursInterface.alerte,
      },

      success: {
        main: couleursInterface.succes,
      },

      background: {
        default: modeSombre
          ? couleursInterface.fondSombre
          : couleursInterface.fondClair,

        paper: modeSombre
          ? couleursInterface.carteSombre
          : couleurs.blanc,
      },

      text: {
        primary: modeSombre
          ? couleurs.texteClair
          : couleurs.texteSombre,

        secondary: modeSombre
          ? couleurs.aliceBlue
          : couleurs.texteSecondaire,
      },
    },

    shape: {
      borderRadius: 14,
    },

    typography: {
      fontFamily: '"Inter", "Segoe UI", sans-serif',

      button: {
        fontWeight: 800,
      },

      h3: {
        fontWeight: 900,
      },

      h4: {
        fontWeight: 900,
      },

      h5: {
        fontWeight: 800,
      },

      h6: {
        fontWeight: 800,
      },
    },

    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            textTransform: 'none',
            transition:
              'transform 0.25s ease, box-shadow 0.25s ease',

            '&:hover': {
              transform: 'translateY(-3px)',
            },

            '&:active': {
              transform: 'scale(0.96)',
            },
          },
        },
      },

      MuiCard: {
        styleOverrides: {
          root: {
            transition:
              'transform 0.3s ease, box-shadow 0.3s ease',
          },
        },
      },

      MuiIconButton: {
        styleOverrides: {
          root: {
            transition:
              'transform 0.25s ease, background-color 0.25s ease',

            '&:active': {
              transform: 'scale(0.9)',
            },
          },
        },
      },
    },
  })
}