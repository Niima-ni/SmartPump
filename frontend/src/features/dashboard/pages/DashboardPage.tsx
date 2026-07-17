import { useMemo, useState } from 'react'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
} from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing'
import EngineeringIcon from '@mui/icons-material/Engineering'
import BuildIcon from '@mui/icons-material/Build'
import RouteIcon from '@mui/icons-material/Route'
import NotificationsIcon from '@mui/icons-material/Notifications'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import LogoutIcon from '@mui/icons-material/Logout'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ScheduleIcon from '@mui/icons-material/Schedule'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'

const largeurMenu = 270

interface DashboardPageProps {
  utilisateur: UtilisateurConnecte
  onDeconnexion: () => void
}

const navigation = [
  { texte: 'Tableau de bord', icone: <DashboardIcon /> },
  { texte: 'Pompes', icone: <PrecisionManufacturingIcon /> },
  { texte: 'Techniciens', icone: <EngineeringIcon /> },
  { texte: 'Interventions', icone: <BuildIcon /> },
  { texte: 'Tournées et anomalies', icone: <RouteIcon /> },
  { texte: 'Notifications', icone: <NotificationsIcon /> },
]

const statistiques = [
  {
    titre: 'Pompes enregistrées',
    valeur: '24',
    detail: '+3 ce mois',
    icone: <PrecisionManufacturingIcon />,
    couleur: '#168aad',
  },
  {
    titre: 'Interventions planifiées',
    valeur: '12',
    detail: '4 cette semaine',
    icone: <ScheduleIcon />,
    couleur: '#34a0a4',
  },
  {
    titre: 'Interventions terminées',
    valeur: '38',
    detail: '+12 % ce mois',
    icone: <CheckCircleIcon />,
    couleur: '#76c893',
  },
  {
    titre: 'Anomalies signalées',
    valeur: '5',
    detail: '2 urgentes',
    icone: <WarningAmberIcon />,
    couleur: '#1a759f',
  },
]

export default function DashboardPage({
  utilisateur,
  onDeconnexion,
}: DashboardPageProps) {
  const [modeSombre, setModeSombre] = useState(
    () => localStorage.getItem('smartpump-theme') === 'dark',
  )

  const [elementActif, setElementActif] = useState('Tableau de bord')

  const changerTheme = () => {
    const nouveauMode = !modeSombre

    setModeSombre(nouveauMode)

    localStorage.setItem(
      'smartpump-theme',
      nouveauMode ? 'dark' : 'light',
    )
  }

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: modeSombre ? 'dark' : 'light',
          primary: {
            main: '#168aad',
            dark: '#184e77',
            light: '#52b69a',
          },
          secondary: {
            main: '#76c893',
          },
          background: {
            default: modeSombre ? '#071a2b' : '#f3f9f8',
            paper: modeSombre ? '#0d2538' : '#ffffff',
          },
        },
        shape: {
          borderRadius: 14,
        },
        typography: {
          fontFamily: '"Inter", "Segoe UI", sans-serif',
        },
      }),
    [modeSombre],
  )

  const nomComplet = `${utilisateur.prenom} ${utilisateur.nom}`

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box sx={{ minHeight: '100vh', display: 'flex' }}>
        <Drawer
          variant="permanent"
          sx={{
            width: largeurMenu,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: largeurMenu,
              border: 0,
              color: '#fff',
              background:
                'linear-gradient(180deg, #184e77 0%, #1e6091 45%, #168aad 100%)',
            },
          }}
        >
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ px: 3, py: 3, alignItems: 'center' }}
          >
            <Box
              sx={{
                width: 46,
                height: 46,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '15px',
                bgcolor: 'rgba(255,255,255,0.16)',
                transition: '0.3s',
                '&:hover': {
                  transform: 'rotate(8deg) scale(1.08)',
                },
              }}
            >
              <PrecisionManufacturingIcon />
            </Box>

            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                SmartPump
              </Typography>

              <Typography variant="caption" sx={{ opacity: 0.75 }}>
                Maintenance préventive
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)' }} />

          <Box sx={{ px: 2, py: 3 }}>
            <List sx={{ display: 'grid', gap: 1 }}>
              {navigation.map((item) => {
                const actif = elementActif === item.texte

                return (
                  <ListItemButton
                    key={item.texte}
                    selected={actif}
                    onClick={() => setElementActif(item.texte)}
                    sx={{
                      minHeight: 50,
                      borderRadius: 3,
                      color: '#fff',
                      transition: 'transform 0.25s, background 0.25s',
                      '& .MuiListItemIcon-root': {
                        color: '#fff',
                        minWidth: 42,
                      },
                      '&.Mui-selected': {
                        bgcolor: 'rgba(217,237,146,0.22)',
                        boxShadow: '0 8px 20px rgba(6,26,64,0.25)',
                      },
                      '&.Mui-selected:hover': {
                        bgcolor: 'rgba(217,237,146,0.28)',
                      },
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.13)',
                        transform: 'translateX(7px)',
                      },
                      '&:active': {
                        transform: 'translateX(7px) scale(0.97)',
                      },
                    }}
                  >
                    <ListItemIcon>{item.icone}</ListItemIcon>
                    <ListItemText primary={item.texte} />
                  </ListItemButton>
                )
              })}
            </List>
          </Box>

          <Box sx={{ mt: 'auto', p: 2 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: 'rgba(255,255,255,0.12)',
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: 'center' }}
              >
                <Avatar sx={{ bgcolor: '#d9ed92', color: '#184e77' }}>
                  {utilisateur.prenom.charAt(0)}
                </Avatar>

                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 700 }}>
                    {nomComplet}
                  </Typography>

                  <Typography variant="caption" sx={{ opacity: 0.75 }}>
                    Administrateur
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Box>
        </Drawer>

        <Box
          component="main"
          sx={{
            width: `calc(100% - ${largeurMenu}px)`,
            ml: `${largeurMenu}px`,
          }}
        >
          <AppBar
            position="sticky"
            elevation={0}
            color="inherit"
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              backdropFilter: 'blur(12px)',
              bgcolor: modeSombre
                ? 'rgba(7,26,43,0.85)'
                : 'rgba(255,255,255,0.85)',
            }}
          >
            <Toolbar sx={{ justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {elementActif}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Gestion et suivi de SmartPump
                </Typography>
              </Box>

              <Stack direction="row" spacing={1}>
                <Tooltip title="Notifications">
                  <IconButton
                    sx={{
                      transition: '0.25s',
                      '&:hover': {
                        transform: 'translateY(-3px) rotate(8deg)',
                        color: 'primary.main',
                      },
                    }}
                  >
                    <NotificationsIcon />
                  </IconButton>
                </Tooltip>

                <Tooltip
                  title={
                    modeSombre
                      ? 'Activer le mode clair'
                      : 'Activer le mode sombre'
                  }
                >
                  <IconButton
                    onClick={changerTheme}
                    sx={{
                      bgcolor: 'action.hover',
                      transition: '0.3s',
                      '&:hover': {
                        transform: 'rotate(20deg) scale(1.12)',
                        bgcolor: 'primary.main',
                        color: '#fff',
                      },
                    }}
                  >
                    {modeSombre ? <LightModeIcon /> : <DarkModeIcon />}
                  </IconButton>
                </Tooltip>

                <Tooltip title="Se déconnecter">
                  <IconButton
                    onClick={onDeconnexion}
                    color="error"
                    sx={{
                      transition: '0.25s',
                      '&:hover': {
                        transform: 'translateX(4px)',
                      },
                    }}
                  >
                    <LogoutIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Toolbar>
          </AppBar>

          <Box sx={{ p: { xs: 2, md: 4 } }}>
            <Box
              sx={{
                p: { xs: 3, md: 4 },
                mb: 4,
                color: '#fff',
                borderRadius: 5,
                overflow: 'hidden',
                position: 'relative',
                background:
                  'linear-gradient(125deg, #184e77 0%, #168aad 48%, #52b69a 100%)',
                boxShadow: '0 18px 45px rgba(22,138,173,0.24)',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  width: 230,
                  height: 230,
                  right: -60,
                  top: -100,
                  borderRadius: '50%',
                  bgcolor: 'rgba(217,237,146,0.16)',
                },
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 900 }}>
                Bonjour {utilisateur.prenom} 👋
              </Typography>

              <Typography sx={{ mt: 1, opacity: 0.85 }}>
                Voici un aperçu des opérations de maintenance préventive.
              </Typography>

              <Button
                variant="contained"
                startIcon={<BuildIcon />}
                sx={{
                  mt: 3,
                  px: 3,
                  py: 1.2,
                  color: '#184e77',
                  bgcolor: '#d9ed92',
                  fontWeight: 800,
                  boxShadow: 'none',
                  transition: '0.25s',
                  '&:hover': {
                    bgcolor: '#b5e48c',
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 24px rgba(6,26,64,0.25)',
                  },
                  '&:active': {
                    transform: 'translateY(0) scale(0.96)',
                  },
                }}
              >
                Planifier une intervention
              </Button>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  xl: 'repeat(4, 1fr)',
                },
                gap: 3,
              }}
            >
              {statistiques.map((statistique) => (
                <Card
                  key={statistique.titre}
                  sx={{
                    border: 1,
                    borderColor: 'divider',
                    boxShadow: modeSombre
                      ? '0 12px 30px rgba(0,0,0,0.20)'
                      : '0 12px 30px rgba(24,78,119,0.08)',
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    '&:hover': {
                      transform: 'translateY(-9px) scale(1.015)',
                      boxShadow: `0 20px 40px ${statistique.couleur}35`,
                    },
                  }}
                >
                  <CardContent>
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                      }}
                    >
                      <Box>
                        <Typography
                          color="text.secondary"
                          sx={{ fontWeight: 600 }}
                        >
                          {statistique.titre}
                        </Typography>

                        <Typography
                          variant="h3"
                          sx={{ my: 1, fontWeight: 900 }}
                        >
                          {statistique.valeur}
                        </Typography>

                        <Chip
                          size="small"
                          icon={<TrendingUpIcon />}
                          label={statistique.detail}
                          sx={{
                            color: statistique.couleur,
                            bgcolor: `${statistique.couleur}18`,
                            fontWeight: 700,
                          }}
                        />
                      </Box>

                      <Box
                        sx={{
                          width: 52,
                          height: 52,
                          display: 'grid',
                          placeItems: 'center',
                          borderRadius: 3,
                          color: '#fff',
                          bgcolor: statistique.couleur,
                          boxShadow: `0 10px 20px ${statistique.couleur}45`,
                        }}
                      >
                        {statistique.icone}
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  lg: '1.5fr 1fr',
                },
                gap: 3,
                mt: 3,
              }}
            >
              <Card sx={{ border: 1, borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Activité de maintenance
                  </Typography>

                  <Typography color="text.secondary" variant="body2">
                    Suivi mensuel des interventions
                  </Typography>

                  <Box
                    sx={{
                      height: 240,
                      mt: 3,
                      px: 2,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'space-around',
                      gap: 2,
                      borderBottom: 1,
                      borderColor: 'divider',
                    }}
                  >
                    {[42, 68, 52, 85, 64, 92, 74].map(
                      (hauteur, index) => (
                        <Tooltip
                          key={index}
                          title={`${hauteur} % d'activité`}
                        >
                          <Box
                            sx={{
                              width: 42,
                              height: `${hauteur}%`,
                              borderRadius: '12px 12px 0 0',
                              background:
                                'linear-gradient(180deg, #76c893, #168aad)',
                              transition: '0.3s',
                              cursor: 'pointer',
                              '&:hover': {
                                transform: 'scaleX(1.15)',
                                filter: 'brightness(1.12)',
                              },
                            }}
                          />
                        </Tooltip>
                      ),
                    )}
                  </Box>
                </CardContent>
              </Card>

              <Card sx={{ border: 1, borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Prochaines interventions
                  </Typography>

                  <Stack spacing={2} sx={{ mt: 3 }}>
                    {[
                      ['Pompe P-104', 'Aujourd’hui', '#168aad'],
                      ['Pompe P-208', 'Demain', '#34a0a4'],
                      ['Pompe P-315', '22 juillet', '#76c893'],
                    ].map(([pompe, date, couleur]) => (
                      <Box
                        key={pompe}
                        sx={{
                          p: 2,
                          borderRadius: 3,
                          bgcolor: 'action.hover',
                          borderLeft: `5px solid ${couleur}`,
                          cursor: 'pointer',
                          transition: '0.25s',
                          '&:hover': {
                            transform: 'translateX(7px)',
                            bgcolor: `${couleur}18`,
                          },
                        }}
                      >
                        <Typography sx={{ fontWeight: 800 }}>
                          {pompe}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {date}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Box>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}