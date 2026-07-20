import PompesPage from '../../pompes/pages/PompesPage'
import { useMemo, useState } from 'react'
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  ThemeProvider,
  Tooltip,
  Typography,
} from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing'
import EngineeringIcon from '@mui/icons-material/Engineering'
import BuildIcon from '@mui/icons-material/Build'
import RouteIcon from '@mui/icons-material/Route'
import NotificationsIcon from '@mui/icons-material/Notifications'
import SettingsIcon from '@mui/icons-material/Settings'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import LogoutIcon from '@mui/icons-material/Logout'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ScheduleIcon from '@mui/icons-material/Schedule'
import ReportProblemIcon from '@mui/icons-material/ReportProblem'
import WaterDropIcon from '@mui/icons-material/WaterDrop'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'
import {
  couleursInterface,
  creerThemeSmartPump,
} from '../../../theme/smartPumpTheme'

const largeurMenu = 210

const couleursEtat = {
  rouge: '#ef4444',
  orange: '#f97316',
  jaune: '#eab308',
  vert: '#22c55e',
  bleu: '#3b82f6',
}

interface DashboardPageProps {
  utilisateur: UtilisateurConnecte
  onDeconnexion: () => void
}

const navigationPrincipale = [
  {
    texte: 'Tableau de bord',
    icone: <DashboardIcon />,
  },
  {
    texte: 'Pompes',
    icone: <PrecisionManufacturingIcon />,
  },
  {
    texte: 'Techniciens',
    icone: <EngineeringIcon />,
  },
  {
    texte: 'Interventions',
    icone: <BuildIcon />,
  },
]

const navigationMaintenance = [
  {
    texte: 'Tournées',
    icone: <RouteIcon />,
  },
  {
    texte: 'Anomalies',
    icone: <WarningAmberIcon />,
    notification: 5,
  },
  {
    texte: 'Notifications',
    icone: <NotificationsIcon />,
  },
  {
    texte: 'Paramètres',
    icone: <SettingsIcon />,
  },
]

const statistiques = [
  {
    titre: 'Anomalies actives',
    valeur: '5',
    evolution: '2 urgentes à traiter',
    couleur: couleursEtat.rouge,
    fond: '#fee2e2',
    icone: <WarningAmberIcon />,
  },
  {
    titre: 'Pompes à surveiller',
    valeur: '8',
    evolution: '3 contrôles cette semaine',
    couleur: couleursEtat.orange,
    fond: '#ffedd5',
    icone: <PrecisionManufacturingIcon />,
  },
  {
    titre: 'Taux de disponibilité',
    valeur: '87%',
    evolution: '+5 % depuis le mois dernier',
    couleur: couleursEtat.vert,
    fond: '#dcfce7',
    icone: <CheckCircleIcon />,
  },
  {
    titre: 'Interventions planifiées',
    valeur: '12',
    evolution: '4 prévues prochainement',
    couleur: couleursEtat.bleu,
    fond: '#dbeafe',
    icone: <ScheduleIcon />,
  },
]

const anomaliesRecentes = [
  {
    titre: 'Vibration anormale',
    description: 'Pompe P-104 · Station Rabat',
    date: 'Il y a 8 minutes',
    couleur: couleursEtat.rouge,
    fond: '#fff1f2',
    icone: <ReportProblemIcon />,
  },
  {
    titre: 'Pression insuffisante',
    description: 'Pompe P-208 · Station Salé',
    date: 'Il y a 25 minutes',
    couleur: couleursEtat.orange,
    fond: '#fff7ed',
    icone: <WarningAmberIcon />,
  },
  {
    titre: 'Température élevée',
    description: 'Pompe P-315 · Station Kénitra',
    date: 'Il y a 1 heure',
    couleur: couleursEtat.jaune,
    fond: '#fefce8',
    icone: <WaterDropIcon />,
  },
]

const interventions = [
  {
    titre: 'Maintenance pompe P-104',
    description: 'Contrôle du moteur et des vibrations',
    statut: 'En cours',
    progression: 65,
    couleur: couleursEtat.bleu,
  },
  {
    titre: 'Inspection pompe P-208',
    description: 'Vérification de la pression',
    statut: 'Terminée',
    progression: 100,
    couleur: couleursEtat.vert,
  },
  {
    titre: 'Révision pompe P-315',
    description: 'Nettoyage et remplacement des filtres',
    statut: 'Planifiée',
    progression: 12,
    couleur: couleursEtat.jaune,
  },
]

const etatPompes = [
  {
    nom: 'Fonctionnelles',
    valeur: 16,
    couleur: couleursEtat.vert,
    progression: 67,
  },
  {
    nom: 'À surveiller',
    valeur: 5,
    couleur: couleursEtat.orange,
    progression: 35,
  },
  {
    nom: 'En maintenance',
    valeur: 2,
    couleur: couleursEtat.bleu,
    progression: 20,
  },
  {
    nom: 'Hors service',
    valeur: 1,
    couleur: couleursEtat.rouge,
    progression: 10,
  },
]

export default function DashboardPage({
  utilisateur,
  onDeconnexion,
}: DashboardPageProps) {
  const [modeSombre, setModeSombre] = useState(
    () => localStorage.getItem('smartpump-theme') === 'dark',
  )

  const [elementActif, setElementActif] =
    useState('Tableau de bord')

  const theme = useMemo(
    () => creerThemeSmartPump(modeSombre),
    [modeSombre],
  )

  const changerTheme = () => {
    const nouveauMode = !modeSombre

    setModeSombre(nouveauMode)

    localStorage.setItem(
      'smartpump-theme',
      nouveauMode ? 'dark' : 'light',
    )
  }

  const nomComplet =
    `${utilisateur.prenom} ${utilisateur.nom}`

  const styleCarte = {
    border: 1,
    borderColor: 'divider',
    borderRadius: 2.5,
    boxShadow: modeSombre
      ? '0 8px 24px rgba(0,0,0,0.16)'
      : '0 8px 24px rgba(15,23,42,0.05)',
    transition:
      'transform 0.25s ease, box-shadow 0.25s ease',

    '&:hover': {
      transform: 'translateY(-3px)',
      boxShadow: modeSombre
        ? '0 14px 32px rgba(0,0,0,0.25)'
        : '0 14px 32px rgba(15,23,42,0.10)',
    },
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          bgcolor: 'background.default',
        }}
      >
        {/* Barre latérale */}
        <Drawer
          variant="permanent"
          sx={{
            width: largeurMenu,
            flexShrink: 0,

            '& .MuiDrawer-paper': {
              width: largeurMenu,
              border: 0,
              color: '#ffffff',
              bgcolor: '#111827',
              backgroundImage: 'none',
            },
          }}
        >
          <Stack
            direction="row"
            spacing={1.2}
            sx={{
              height: 66,
              px: 2,
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2,
                bgcolor: couleursInterface.primaire,
                color: '#24324a',
                transition: '0.25s',

                '&:hover': {
                  transform: 'rotate(8deg) scale(1.08)',
                },
              }}
            >
              <WaterDropIcon sx={{ fontSize: 20 }} />
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: 16,
                  lineHeight: 1.1,
                  fontWeight: 800,
                }}
              >
                SmartPump
              </Typography>

              <Typography
                sx={{
                  mt: 0.3,
                  fontSize: 10.5,
                  color: 'rgba(255,255,255,0.58)',
                }}
              >
                Maintenance préventive
              </Typography>
            </Box>
          </Stack>

          <Divider
            sx={{
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          />

          <Box sx={{ px: 1.2, py: 2 }}>
            <Typography
              sx={{
                px: 1.3,
                mb: 0.8,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 1,
                color: 'rgba(255,255,255,0.40)',
              }}
            >
              PRINCIPAL
            </Typography>

            <List
              disablePadding
              sx={{
                display: 'grid',
                gap: 0.4,
              }}
            >
              {navigationPrincipale.map((item) => {
                const actif = elementActif === item.texte

                return (
                  <ListItemButton
                    key={item.texte}
                    selected={actif}
                    onClick={() =>
                      setElementActif(item.texte)
                    }
                    sx={{
                      minHeight: 38,
                      px: 1.3,
                      py: 0.6,
                      borderRadius: 1.5,
                      color: 'rgba(255,255,255,0.78)',
                      transition: '0.22s',

                      '& .MuiListItemIcon-root': {
                        minWidth: 32,
                        color: 'inherit',
                      },

                      '& .MuiSvgIcon-root': {
                        fontSize: 17,
                      },

                      '&.Mui-selected': {
                        color: '#24324a',
                        bgcolor: couleursInterface.primaire,
                      },

                      '&.Mui-selected:hover': {
                        bgcolor: couleursInterface.primaireClaire,
                      },

                      '&:hover': {
                        color: '#ffffff',
                        bgcolor: 'rgba(255,255,255,0.08)',
                        transform: 'translateX(3px)',
                      },
                    }}
                  >
                    <ListItemIcon>
                      {item.icone}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: actif ? 700 : 500,
                          }}
                        >
                          {item.texte}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                )
              })}
            </List>

            <Typography
              sx={{
                px: 1.3,
                mt: 2.5,
                mb: 0.8,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 1,
                color: 'rgba(255,255,255,0.40)',
              }}
            >
              MAINTENANCE
            </Typography>

            <List
              disablePadding
              sx={{
                display: 'grid',
                gap: 0.4,
              }}
            >
              {navigationMaintenance.map((item) => {
                const actif = elementActif === item.texte

                return (
                  <ListItemButton
                    key={item.texte}
                    selected={actif}
                    onClick={() =>
                      setElementActif(item.texte)
                    }
                    sx={{
                      minHeight: 38,
                      px: 1.3,
                      py: 0.6,
                      borderRadius: 1.5,
                      color: 'rgba(255,255,255,0.78)',
                      transition: '0.22s',

                      '& .MuiListItemIcon-root': {
                        minWidth: 32,
                        color: 'inherit',
                      },

                      '& .MuiSvgIcon-root': {
                        fontSize: 17,
                      },

                      '&.Mui-selected': {
                        color: '#24324a',
                        bgcolor: couleursInterface.primaire,
                      },

                      '&.Mui-selected:hover': {
                        bgcolor: couleursInterface.primaireClaire,
                      },

                      '&:hover': {
                        color: '#ffffff',
                        bgcolor: 'rgba(255,255,255,0.08)',
                        transform: 'translateX(3px)',
                      },
                    }}
                  >
                    <ListItemIcon>
                      {item.icone}
                    </ListItemIcon>

                    <ListItemText
                      primary={
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: actif ? 700 : 500,
                          }}
                        >
                          {item.texte}
                        </Typography>
                      }
                    />

                    {item.notification && (
                      <Box
                        sx={{
                          minWidth: 20,
                          height: 20,
                          px: 0.6,
                          display: 'grid',
                          placeItems: 'center',
                          borderRadius: 10,
                          bgcolor: couleursEtat.rouge,
                          color: '#ffffff',
                          fontSize: 10,
                          fontWeight: 800,
                        }}
                      >
                        {item.notification}
                      </Box>
                    )}
                  </ListItemButton>
                )
              })}
            </List>
          </Box>

          <Box sx={{ mt: 'auto', p: 1.3 }}>
            <Box
              sx={{
                p: 1.2,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center' }}
              >
                <Avatar
                  sx={{
                    width: 31,
                    height: 31,
                    fontSize: 13,
                    bgcolor: couleursInterface.secondaire,
                    color: '#24324a',
                  }}
                >
                  {utilisateur.prenom.charAt(0)}
                </Avatar>

                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography
                    noWrap
                    sx={{
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {nomComplet}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 9.5,
                      color: 'rgba(255,255,255,0.50)',
                    }}
                  >
                    Administrateur
                  </Typography>
                </Box>

                <Tooltip title="Se déconnecter">
                  <IconButton
                    onClick={onDeconnexion}
                    size="small"
                    sx={{
                      color: 'rgba(255,255,255,0.62)',

                      '&:hover': {
                        color: '#ffffff',
                        bgcolor: 'rgba(239,68,68,0.25)',
                        transform: 'translateX(2px)',
                      },
                    }}
                  >
                    <LogoutIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>
          </Box>
        </Drawer>

        {/* Contenu principal */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            minHeight: '100vh',
          }}
        >
          {/* En-tête compact */}
          <Box
            sx={{
              height: 66,
              px: 2.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'background.paper',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 18,
                  lineHeight: 1.2,
                  fontWeight: 800,
                }}
              >
                {elementActif}
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ mt: 0.3, fontSize: 11 }}
              >
                Vue d’ensemble de la maintenance
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={0.7}
              sx={{ alignItems: 'center' }}
            >
              <Tooltip title="Notifications">
                <IconButton size="small">
                  <NotificationsIcon sx={{ fontSize: 19 }} />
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
                  size="small"
                  onClick={changerTheme}
                  sx={{
                    bgcolor: 'action.hover',

                    '&:hover': {
                      bgcolor: 'primary.main',
                      color: '#24324a',
                      transform: 'rotate(15deg)',
                    },
                  }}
                >
                  {modeSombre
                    ? <LightModeIcon sx={{ fontSize: 19 }} />
                    : <DarkModeIcon sx={{ fontSize: 19 }} />}
                </IconButton>
              </Tooltip>
            </Stack>
          </Box>

          {elementActif === 'Pompes' ? (
            <Box sx={{ p: 2.5 }}>
              <PompesPage />
            </Box>
          ) : (
            <Box sx={{ p: 2.5 }}>
              {/* Statistiques */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    xl: 'repeat(4, 1fr)',
                  },
                  gap: 1.8,
                }}
              >
                {statistiques.map((statistique) => (
                  <Card
                    key={statistique.titre}
                    sx={styleCarte}
                  >
                    <CardContent
                      sx={{
                        p: 2,
                        '&:last-child': { pb: 2 },
                      }}
                    >
                      <Stack
                        direction="row"
                        sx={{
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Box>
                          <Typography
                            color="text.secondary"
                            sx={{
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            {statistique.titre}
                          </Typography>

                          <Typography
                            sx={{
                              mt: 0.7,
                              fontSize: 29,
                              lineHeight: 1,
                              fontWeight: 800,
                              color: statistique.couleur,
                            }}
                          >
                            {statistique.valeur}
                          </Typography>

                          <Typography
                            sx={{
                              mt: 0.8,
                              fontSize: 10,
                              color: statistique.couleur,
                            }}
                          >
                            {statistique.evolution}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            width: 34,
                            height: 34,
                            display: 'grid',
                            placeItems: 'center',
                            borderRadius: 1.6,
                            bgcolor: statistique.fond,
                            color: statistique.couleur,
                          }}
                        >
                          {statistique.icone}
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Box>

              {/* Graphique et état des pompes */}
              <Box
                sx={{
                  mt: 2,
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    lg: 'minmax(0, 1.7fr) minmax(260px, 0.8fr)',
                  },
                  gap: 2,
                }}
              >
                <Card sx={styleCarte}>
                  <CardContent
                    sx={{
                      p: 2,
                      '&:last-child': { pb: 2 },
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box>
                        <Typography
                          sx={{
                            fontSize: 14.5,
                            fontWeight: 800,
                          }}
                        >
                          Activité des interventions
                        </Typography>

                        <Typography
                          color="text.secondary"
                          sx={{ mt: 0.3, fontSize: 10.5 }}
                        >
                          Interventions détectées par jour
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={0.5}>
                        {['7J', '30J', '90J'].map((periode) => (
                          <Chip
                            key={periode}
                            size="small"
                            label={periode}
                            sx={{
                              height: 23,
                              fontSize: 9.5,
                              borderRadius: 1,
                              bgcolor:
                                periode === '7J'
                                  ? 'primary.main'
                                  : 'action.hover',
                              color:
                                periode === '7J'
                                  ? '#24324a'
                                  : 'text.secondary',
                            }}
                          />
                        ))}
                      </Stack>
                    </Stack>

                    <Box sx={{ mt: 2, height: 218 }}>
                      <svg
                        viewBox="0 0 700 230"
                        width="100%"
                        height="100%"
                        preserveAspectRatio="none"
                      >
                        {[35, 80, 125, 170].map((y) => (
                          <line
                            key={y}
                            x1="45"
                            y1={y}
                            x2="680"
                            y2={y}
                            stroke={
                              modeSombre ? '#334155' : '#e5e7eb'
                            }
                            strokeWidth="1"
                          />
                        ))}

                        <path
                          d="M45 165 C110 150, 120 125, 190 128 S275 95, 340 105 S430 67, 500 75 S610 45, 680 60 L680 190 L45 190 Z"
                          fill="#83bcff"
                          fillOpacity="0.22"
                        />

                        <path
                          d="M45 165 C110 150, 120 125, 190 128 S275 95, 340 105 S430 67, 500 75 S610 45, 680 60"
                          fill="none"
                          stroke="#568fcf"
                          strokeWidth="3"
                        />

                        <path
                          d="M45 180 C115 170, 130 155, 195 165 S280 138, 345 150 S435 118, 505 130 S610 95, 680 105"
                          fill="none"
                          stroke="#eccbd9"
                          strokeWidth="3"
                        />

                        {[
                          ['Lun', 45],
                          ['Mar', 150],
                          ['Mer', 255],
                          ['Jeu', 360],
                          ['Ven', 465],
                          ['Sam', 570],
                          ['Dim', 675],
                        ].map(([jour, x]) => (
                          <text
                            key={jour}
                            x={x}
                            y="215"
                            textAnchor="middle"
                            fill={
                              modeSombre ? '#94a3b8' : '#64748b'
                            }
                            fontSize="10"
                          >
                            {jour}
                          </text>
                        ))}
                      </svg>
                    </Box>

                    <Stack
                      direction="row"
                      spacing={2}
                      sx={{
                        mt: 0.5,
                        justifyContent: 'center',
                      }}
                    >
                      <Legende
                        couleur="#568fcf"
                        texte="Planifiées"
                      />

                      <Legende
                        couleur="#eccbd9"
                        texte="Terminées"
                      />
                    </Stack>
                  </CardContent>
                </Card>

                <Card sx={styleCarte}>
                  <CardContent
                    sx={{
                      p: 2,
                      '&:last-child': { pb: 2 },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 14.5,
                        fontWeight: 800,
                      }}
                    >
                      État des pompes
                    </Typography>

                    <Typography
                      color="text.secondary"
                      sx={{ mt: 0.3, fontSize: 10.5 }}
                    >
                      Répartition des 24 équipements
                    </Typography>

                    <Stack spacing={2} sx={{ mt: 2.5 }}>
                      {etatPompes.map((etat) => (
                        <Box key={etat.nom}>
                          <Stack
                            direction="row"
                            sx={{
                              mb: 0.6,
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={0.8}
                              sx={{ alignItems: 'center' }}
                            >
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  bgcolor: etat.couleur,
                                }}
                              />

                              <Typography
                                sx={{
                                  fontSize: 12,
                                  fontWeight: 600,
                                }}
                              >
                                {etat.nom}
                              </Typography>
                            </Stack>

                            <Typography
                              sx={{
                                fontSize: 12,
                                fontWeight: 800,
                              }}
                            >
                              {etat.valeur}
                            </Typography>
                          </Stack>

                          <LinearProgress
                            variant="determinate"
                            value={etat.progression}
                            sx={{
                              height: 5,
                              borderRadius: 5,
                              bgcolor: 'action.hover',

                              '& .MuiLinearProgress-bar': {
                                borderRadius: 5,
                                bgcolor: etat.couleur,
                              },
                            }}
                          />
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Box>

              {/* Anomalies et interventions */}
              <Box
                sx={{
                  mt: 2,
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    lg: 'minmax(0, 1fr) minmax(0, 1fr)',
                  },
                  gap: 2,
                }}
              >
                <Card sx={styleCarte}>
                  <CardContent
                    sx={{
                      p: 2,
                      '&:last-child': { pb: 2 },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 14.5,
                        fontWeight: 800,
                      }}
                    >
                      Anomalies récentes
                    </Typography>

                    <Stack spacing={1} sx={{ mt: 1.5 }}>
                      {anomaliesRecentes.map((anomalie) => (
                        <Box
                          key={anomalie.titre}
                          sx={{
                            p: 1.3,
                            borderRadius: 1.7,
                            border: `1px solid ${anomalie.couleur}20`,
                            bgcolor: modeSombre
                              ? `${anomalie.couleur}12`
                              : anomalie.fond,
                            cursor: 'pointer',
                            transition: '0.22s',

                            '&:hover': {
                              transform: 'translateX(4px)',
                              borderColor: anomalie.couleur,
                            },
                          }}
                        >
                          <Stack
                            direction="row"
                            spacing={1.2}
                            sx={{ alignItems: 'flex-start' }}
                          >
                            <Box
                              sx={{
                                mt: 0.1,
                                width: 27,
                                height: 27,
                                flexShrink: 0,
                                display: 'grid',
                                placeItems: 'center',
                                borderRadius: '50%',
                                color: '#ffffff',
                                bgcolor: anomalie.couleur,

                                '& .MuiSvgIcon-root': {
                                  fontSize: 16,
                                },
                              }}
                            >
                              {anomalie.icone}
                            </Box>

                            <Box>
                              <Typography
                                sx={{
                                  fontSize: 12,
                                  fontWeight: 800,
                                }}
                              >
                                {anomalie.titre}
                              </Typography>

                              <Typography
                                color="text.secondary"
                                sx={{ mt: 0.2, fontSize: 10 }}
                              >
                                {anomalie.description}
                              </Typography>

                              <Typography
                                color="text.secondary"
                                sx={{ mt: 0.3, fontSize: 9 }}
                              >
                                {anomalie.date}
                              </Typography>
                            </Box>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>

                <Card sx={styleCarte}>
                  <CardContent
                    sx={{
                      p: 2,
                      '&:last-child': { pb: 2 },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 14.5,
                        fontWeight: 800,
                      }}
                    >
                      Interventions en cours
                    </Typography>

                    <Stack spacing={1} sx={{ mt: 1.5 }}>
                      {interventions.map((intervention) => (
                        <Box
                          key={intervention.titre}
                          sx={{
                            p: 1.3,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1.7,
                            cursor: 'pointer',
                            transition: '0.22s',

                            '&:hover': {
                              transform: 'translateY(-2px)',
                              borderColor: intervention.couleur,
                            },
                          }}
                        >
                          <Stack
                            direction="row"
                            sx={{
                              alignItems: 'flex-start',
                              justifyContent: 'space-between',
                            }}
                          >
                            <Box>
                              <Typography
                                sx={{
                                  fontSize: 12,
                                  fontWeight: 800,
                                }}
                              >
                                {intervention.titre}
                              </Typography>

                              <Typography
                                color="text.secondary"
                                sx={{ mt: 0.25, fontSize: 10 }}
                              >
                                {intervention.description}
                              </Typography>
                            </Box>

                            <Chip
                              size="small"
                              label={intervention.statut}
                              sx={{
                                height: 19,
                                fontSize: 8.5,
                                color: intervention.couleur,
                                bgcolor:
                                  `${intervention.couleur}18`,
                              }}
                            />
                          </Stack>

                          <LinearProgress
                            variant="determinate"
                            value={intervention.progression}
                            sx={{
                              mt: 1.2,
                              height: 5,
                              borderRadius: 5,
                              bgcolor: 'action.hover',

                              '& .MuiLinearProgress-bar': {
                                borderRadius: 5,
                                bgcolor: intervention.couleur,
                              },
                            }}
                          />

                          <Typography
                            color="text.secondary"
                            sx={{ mt: 0.6, fontSize: 9 }}
                          >
                            {intervention.progression}% terminé
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  )
}

interface LegendeProps {
  couleur: string
  texte: string
}

function Legende({ couleur, texte }: LegendeProps) {
  return (
    <Stack
      direction="row"
      spacing={0.6}
      sx={{ alignItems: 'center' }}
    >
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          bgcolor: couleur,
        }}
      />

      <Typography
        color="text.secondary"
        sx={{ fontSize: 9.5 }}
      >
        {texte}
      </Typography>
    </Stack>
  )
}