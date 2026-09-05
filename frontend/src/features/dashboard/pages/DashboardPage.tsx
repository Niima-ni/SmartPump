import {
  InterventionsPage,
} from '../../interventions/pages/InterventionsPage'

import UtilisateursPage from '../../utilisateurs/pages/UtilisateursPage'
import PompesPage from '../../pompes/pages/PompesPage'
import LocationCityIcon from '@mui/icons-material/LocationCity'
import StationsPage from '../../stations/pages/StationsPage'
import TourneesPage from '../../tournees/pages/TourneesPage'
import { useEffect, useMemo, useState } from 'react'
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CssBaseline,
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
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import LogoutIcon from '@mui/icons-material/Logout'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import ScheduleIcon from '@mui/icons-material/Schedule'
import ReportProblemIcon from '@mui/icons-material/ReportProblem'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'
import {
  couleursInterface,
  creerThemeSmartPump,
} from '../../../theme/smartPumpTheme'
import { listerPompes } from '../../pompes/api/pompeApi'
import { obtenirInterventions } from '../../interventions/api/interventionApi'
import { obtenirAnomalies } from '../../anomalies/api/anomalieApi'
import type { Anomalie } from '../../anomalies/types/anomalie.types'
import { obtenirTournees } from '../../tournees/api/tourneeApi'
import type { Tournee } from '../../tournees/types/tournee.types'
import type { Pompe } from '../../pompes/types/pompe.types'
import type { Intervention } from '../../interventions/types/intervention.types'
import NotificationsPage from '../../notifications/pages/NotificationsPage'
import { compterNotificationsNonLues } from '../../notifications/api/notificationApi'
import AnomaliesPage from '../../anomalies/pages/AnomaliesPage'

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

type TypeUtilisateur =
  | 'ADMINISTRATEUR'
  | 'RESPONSABLE_MAINTENANCE'
  | 'AGENT_CONTROLE'
  | 'TECHNICIEN'

const pageInitialeParRole: Record<TypeUtilisateur, string> = {
  ADMINISTRATEUR: 'Utilisateurs',
  RESPONSABLE_MAINTENANCE: 'Tableau de bord',
  AGENT_CONTROLE: 'Mes tournees',
  TECHNICIEN: 'Mes interventions',
}

const libelleRole: Record<TypeUtilisateur, string> = {
  ADMINISTRATEUR: 'Administrateur',
  RESPONSABLE_MAINTENANCE: 'Responsable maintenance',
  AGENT_CONTROLE: 'Agent de controle',
  TECHNICIEN: 'Technicien',
}

const navigationParRole = {
  ADMINISTRATEUR: [
    {
      texte: 'Utilisateurs',
      icone: <EngineeringIcon />,
    },
  ],

  RESPONSABLE_MAINTENANCE: [
    {
      texte: 'Tableau de bord',
      icone: <DashboardIcon />,
    },
    {
      texte: 'Stations',
      icone: <LocationCityIcon />,
    },
    {
      texte: 'Pompes',
      icone: <PrecisionManufacturingIcon />,
    },
    {
      texte: 'Tournees',
      icone: <RouteIcon />,
    },
    {
      texte: 'Anomalies',
      icone: <WarningAmberIcon />,
    },
    {
      texte: 'Interventions',
      icone: <BuildIcon />,
    },
  ],

  AGENT_CONTROLE: [
    {
      texte: 'Mes tournees',
      icone: <RouteIcon />,
    },
    {
      texte: 'Stations',
      icone: <LocationCityIcon />,
    },
    {
      texte: 'Pompes',
      icone: <PrecisionManufacturingIcon />,
    },
  ],

  TECHNICIEN: [
    {
      texte: 'Mes interventions',
      icone: <BuildIcon />,
    },
    {
      texte: 'Stations',
      icone: <LocationCityIcon />,
    },
    {
      texte: 'Pompes',
      icone: <PrecisionManufacturingIcon />,
    },
  ],
}

function convertirEnDate(valeur: unknown): Date | null {
  if (
    valeur === null
    || valeur === undefined
    || valeur === ''
  ) {
    return null
  }

  let dateConvertie: Date

  if (Array.isArray(valeur)) {
    const [
      annee,
      mois,
      jour,
      heure = 0,
      minute = 0,
      seconde = 0,
    ] = valeur

    dateConvertie = new Date(
      Number(annee),
      Number(mois) - 1,
      Number(jour),
      Number(heure),
      Number(minute),
      Number(seconde),
    )
  } else if (typeof valeur === 'string') {
    dateConvertie = new Date(
      valeur.trim().replace(' ', 'T'),
    )
  } else {
    dateConvertie = new Date(
      valeur as number | Date,
    )
  }

  return Number.isNaN(dateConvertie.getTime())
    ? null
    : dateConvertie
}

function convertirDate(date: unknown): Date {
  if (Array.isArray(date)) {
    return new Date(
      Number(date[0]),
      Number(date[1]) - 1,
      Number(date[2]),
      Number(date[3] ?? 0),
      Number(date[4] ?? 0),
      Number(date[5] ?? 0),
    )
  }

  return new Date(
    typeof date === 'string'
      ? date.replace(' ', 'T')
      : date as number,
  )
}

export default function DashboardPage({
  utilisateur,
  onDeconnexion,
}: DashboardPageProps) {
  const [modeSombre, setModeSombre] = useState(
    () => localStorage.getItem('smartpump-theme') === 'dark',
  )

  const typeUtilisateur =
    utilisateur.typeUtilisateur as TypeUtilisateur

  const navigationAutorisee = [
    ...(navigationParRole[typeUtilisateur] ?? []),
    ...(typeUtilisateur !== 'ADMINISTRATEUR'
      ? [{
          texte: 'Notifications',
          icone: <NotificationsIcon />,
        }]
      : []),
  ]

  const [elementActif, setElementActif] = useState(
    () =>
      pageInitialeParRole[typeUtilisateur] ??
      navigationAutorisee[0]?.texte ??
      '',
  )

  const theme = useMemo(
    () => creerThemeSmartPump(modeSombre),
    [modeSombre],
  )

  const [pompesDashboard, setPompesDashboard] =
    useState<Pompe[]>([])

  const [interventionsDashboard, setInterventionsDashboard] =
    useState<Intervention[]>([])

  const [anomaliesDashboard, setAnomaliesDashboard] =
    useState<Anomalie[]>([])

  const [tourneesDashboard, setTourneesDashboard] =
    useState<Tournee[]>([])

  const [chargementDashboard, setChargementDashboard] =
    useState(false)

  const [erreurDashboard, setErreurDashboard] =
    useState('')

  const [
    nombreNotificationsNonLues,
    setNombreNotificationsNonLues,
  ] = useState(0)

  useEffect(() => {
    if (typeUtilisateur === 'ADMINISTRATEUR') {
      setNombreNotificationsNonLues(0)
      return
    }

    let composantActif = true

    const chargerNombreNotifications = async () => {
      try {
        const nombre =
          await compterNotificationsNonLues(
            utilisateur.id,
          )

        if (composantActif) {
          setNombreNotificationsNonLues(nombre)
        }
      } catch {
        if (composantActif) {
          setNombreNotificationsNonLues(0)
        }
      }
    }

    void chargerNombreNotifications()

    const intervalle = window.setInterval(
      () => {
        void chargerNombreNotifications()
      },
      30000,
    )

    return () => {
      composantActif = false
      window.clearInterval(intervalle)
    }
  }, [typeUtilisateur, utilisateur.id])

  useEffect(() => {
    if (typeUtilisateur !== 'RESPONSABLE_MAINTENANCE') {
      return
    }

    let composantActif = true

    const chargerDashboard = async () => {
      setChargementDashboard(true)
      setErreurDashboard('')

      try {
        const [
          pompes,
          interventionsRecues,
          anomaliesRecues,
          tourneesRecues,
        ] = await Promise.all([
          listerPompes(),
          obtenirInterventions(),
          obtenirAnomalies(),
          obtenirTournees(),
        ])

        if (composantActif) {
          setPompesDashboard(pompes)
          setInterventionsDashboard(interventionsRecues)
          setAnomaliesDashboard(anomaliesRecues)
          setTourneesDashboard(tourneesRecues)
        }
      } catch {
        if (composantActif) {
          setErreurDashboard(
            'Impossible de charger les statistiques',
          )
        }
      } finally {
        if (composantActif) {
          setChargementDashboard(false)
        }
      }
    }

    void chargerDashboard()

    return () => {
      composantActif = false
    }
  }, [typeUtilisateur])

  const statistiques = useMemo(() => {
    const totalPompes = pompesDashboard.length

    const horsService = pompesDashboard.filter(
      (pompe) => pompe.etatPompe === 'HORS_SERVICE',
    ).length

    const anomaliesNonTraitees =
      anomaliesDashboard.filter(
        (anomalie) => anomalie.statut !== 'TRAITEE',
      ).length

    const interventionsEnCours =
      interventionsDashboard.filter(
        (intervention) =>
          intervention.statut === 'EN_COURS',
      ).length

    const maintenant = new Date()

    maintenant.setHours(0, 0, 0, 0)

    const tourneesAVenir =
      tourneesDashboard.filter((tournee) => {
        if (
          tournee.statut !== 'PLANIFIEE'
          && tournee.statut !== 'AFFECTEE'
        ) {
          return false
        }

        const datePrevue =
          convertirEnDate(tournee.datePrevue)

        return (
          datePrevue !== null
          && datePrevue >= maintenant
        )
      }).length

    return [
      {
        titre: 'Pompes hors service',
        valeur: String(horsService),
        evolution:
          `${totalPompes} pompes enregistrees`,
        couleur: couleursEtat.rouge,
        fond: '#fee2e2',
        icone: <WarningAmberIcon />,
      },
      {
        titre: 'Anomalies non traitees',
        valeur: String(anomaliesNonTraitees),
        evolution: 'Anomalies necessitant un suivi',
        couleur: couleursEtat.orange,
        fond: '#ffedd5',
        icone: <ReportProblemIcon />,
      },
      {
        titre: 'Interventions en cours',
        valeur: String(interventionsEnCours),
        evolution: 'Maintenances actuellement executees',
        couleur: couleursEtat.bleu,
        fond: '#dbeafe',
        icone: <BuildIcon />,
      },
      {
        titre: 'Tournees a venir',
        valeur: String(tourneesAVenir),
        evolution: 'Tournees planifiees ou affectees',
        couleur: couleursEtat.vert,
        fond: '#dcfce7',
        icone: <ScheduleIcon />,
      },
    ]
  }, [
    pompesDashboard,
    anomaliesDashboard,
    interventionsDashboard,
    tourneesDashboard,
  ])

  const anomaliesRecentes = useMemo(
    () =>
      [...anomaliesDashboard]
        .sort(
          (premiere, seconde) =>
            (convertirEnDate(
              seconde.dateDetection,
            )?.getTime() ?? 0)
            - (convertirEnDate(
              premiere.dateDetection,
            )?.getTime() ?? 0),
        )
        .slice(0, 5),
    [anomaliesDashboard],
  )

  const prochainesTournees = useMemo(() => {
    const maintenant = new Date()

    maintenant.setHours(0, 0, 0, 0)

    return tourneesDashboard
      .filter((tournee) => {
        if (
          tournee.statut !== 'PLANIFIEE'
          && tournee.statut !== 'AFFECTEE'
        ) {
          return false
        }

        const datePrevue =
          convertirEnDate(tournee.datePrevue)

        return (
          datePrevue !== null
          && datePrevue >= maintenant
        )
      })
      .sort(
        (premiere, seconde) =>
          (convertirEnDate(
            premiere.datePrevue,
          )?.getTime() ?? 0)
          - (convertirEnDate(
            seconde.datePrevue,
          )?.getTime() ?? 0),
      )
      .slice(0, 5)
  }, [tourneesDashboard])

  void prochainesTournees

  const etatPompes = useMemo(() => {
    const total = pompesDashboard.length

    const creerEtat = (
      nom: string,
      etat: Pompe['etatPompe'],
      couleur: string,
    ) => {
      const valeur = pompesDashboard.filter(
        (pompe) => pompe.etatPompe === etat,
      ).length

      return {
        nom,
        valeur,
        couleur,
        progression:
          total === 0
            ? 0
            : Math.round((valeur / total) * 100),
      }
    }

    return [
      creerEtat(
        'Fonctionnelles',
        'FONCTIONNELLE',
        couleursEtat.vert,
      ),
      creerEtat(
        'A surveiller',
        'A_SURVEILLER',
        couleursEtat.orange,
      ),
      creerEtat(
        'En maintenance',
        'EN_MAINTENANCE',
        couleursEtat.bleu,
      ),
      creerEtat(
        'Hors service',
        'HORS_SERVICE',
        couleursEtat.rouge,
      ),
    ]
  }, [pompesDashboard])

  const repartitionInterventions = [
    {
      statut: 'PLANIFIEE',
      libelle: 'Planifiées',
      couleur: '#3b82f6',
    },
    {
      statut: 'EN_COURS',
      libelle: 'En cours',
      couleur: '#f97316',
    },
    {
      statut: 'TERMINEE',
      libelle: 'Terminées',
      couleur: '#22c55e',
    },
    {
      statut: 'ANNULEE',
      libelle: 'Annulées',
      couleur: '#ef4444',
    },
  ].map((element) => ({
    ...element,
    nombre: interventionsDashboard.filter(
      (intervention) =>
        intervention.statut === element.statut,
    ).length,
  }))

  const prochainesInterventions = useMemo(() => {
    return interventionsDashboard
      .filter(
        (intervention) =>
          intervention.statut === 'PLANIFIEE',
      )
      .sort((premiere, deuxieme) => {
        return (
          convertirDate(premiere.datePrevue).getTime()
          - convertirDate(deuxieme.datePrevue).getTime()
        )
      })
      .slice(0, 3)
  }, [interventionsDashboard])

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
            overflowX: 'hidden',

            '& .MuiDrawer-paper': {
              width: largeurMenu,
              border: 0,
              color: '#ffffff',
              bgcolor: '#111827',
              backgroundImage: 'none',
              overflowX: 'hidden',
            },
          }}
        >
          {/* Logo */}
          <Box
            sx={{
              minHeight: 88,
              px: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              overflow: 'hidden',
            }}
          >
            <Box
              component="img"
              src="/images/logo-smartpump.png"
              alt="Logo SmartPump"
              sx={{
                display: 'block',
                width: '100%',
                height: 120,
                objectFit: 'contain',
                mx: 'auto',
              }}
            />
          </Box>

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
              {navigationAutorisee.map((item) => {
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
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: actif ? 700 : 500,
                            }}
                          >
                            {item.texte}
                          </Typography>

                          {item.texte === 'Notifications' &&
                            nombreNotificationsNonLues > 0 && (
                              <Box
                                component="span"
                                sx={{
                                  minWidth: 20,
                                  height: 20,
                                  px: 0.6,
                                  borderRadius: '999px',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  bgcolor: '#dc2626',
                                  color: '#ffffff',
                                  fontSize: 11,
                                  lineHeight: 1,
                                  fontWeight: 800,
                                }}
                              >
                                {nombreNotificationsNonLues > 99
                                  ? '99+'
                                  : nombreNotificationsNonLues}
                              </Box>
                            )}
                        </Box>
                      }
                    />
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
                    {libelleRole[typeUtilisateur]}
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
              width: '100%',
            }}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: 'text.primary',
                }}
              >
              
              </Typography>

              <Stack
                direction="row"
                spacing={1}
                sx={{
                  ml: 'auto',
                  alignItems: 'center',
                }}
              >
                {typeUtilisateur !== 'ADMINISTRATEUR' && (
                <Tooltip title="Notifications">
                  <IconButton
                    size="small"
                    onClick={() =>
                      setElementActif('Notifications')
                    }
                    sx={{ position: 'relative' }}
                  >
                    <NotificationsIcon sx={{ fontSize: 19 }} />

                    {nombreNotificationsNonLues > 0 && (
                      <Box
                        component="span"
                        sx={{
                          position: 'absolute',
                          top: -4,
                          right: -6,
                          minWidth: 17,
                          height: 17,
                          px: 0.4,
                          borderRadius: '999px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: '#dc2626',
                          color: '#ffffff',
                          border: '2px solid',
                          borderColor: 'background.paper',
                          fontSize: 9,
                          lineHeight: 1,
                          fontWeight: 800,
                        }}
                      >
                        {nombreNotificationsNonLues > 99
                          ? '99+'
                          : nombreNotificationsNonLues}
                      </Box>
                    )}
                  </IconButton>
                </Tooltip>
                )}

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
          </Box>

          {elementActif === 'Notifications' ? (
            <NotificationsPage
              utilisateur={utilisateur}
              onNombreNonLuChange={
                setNombreNotificationsNonLues
              }
            />
          ) : elementActif === 'Stations' ? (
            <Box sx={{ p: 2.5 }}>
              <StationsPage utilisateur={utilisateur} />
            </Box>
          ) : elementActif === 'Pompes' ? (
            <Box sx={{ p: 2.5 }}>
              <PompesPage utilisateur={utilisateur} />
            </Box>
          ) : elementActif === 'Anomalies' ? (
            <AnomaliesPage utilisateur={utilisateur} />
          ) : (
            elementActif === 'Interventions' ||
            elementActif === 'Mes interventions'
          ) ? (
            <InterventionsPage utilisateur={utilisateur} />
          ) : elementActif === 'Utilisateurs' ? (
            <UtilisateursPage />
          ) : (
            elementActif === 'Tournees' ||
            elementActif === 'Mes tournees'
          ) ? (
            <TourneesPage utilisateur={utilisateur} />
          ) : elementActif === 'Tableau de bord' ? (
            <Box sx={{ p: 2.5 }}>
              {chargementDashboard && (
                <LinearProgress sx={{ mb: 2 }} />
              )}

              {erreurDashboard && (
                <Typography
                  color="error"
                  sx={{ mb: 2, fontSize: 12 }}
                >
                  {erreurDashboard}
                </Typography>
              )}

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
                {/* Carte des interventions par statut */}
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
                      Interventions par statut
                    </Typography>

                    <Typography
                      color="text.secondary"
                      sx={{ mt: 0.3, fontSize: 10.5 }}
                    >
                      Répartition réelle de{' '}
                      {interventionsDashboard.length}{' '}
                      intervention
                      {interventionsDashboard.length > 1 ? 's' : ''}
                    </Typography>

                    <Stack spacing={2.2} sx={{ mt: 3 }}>
                      {repartitionInterventions.map((element) => {
                        const pourcentage =
                          interventionsDashboard.length === 0
                            ? 0
                            : Math.round(
                                (element.nombre
                                  / interventionsDashboard.length)
                                  * 100,
                              )

                        return (
                          <Box key={element.statut}>
                            <Stack
                              direction="row"
                              sx={{
                                mb: 0.7,
                                alignItems: 'center',
                                justifyContent: 'space-between',
                              }}
                            >
                              <Stack
                                direction="row"
                                spacing={1}
                                sx={{ alignItems: 'center' }}
                              >
                                <Box
                                  sx={{
                                    width: 9,
                                    height: 9,
                                    borderRadius: '50%',
                                    bgcolor: element.couleur,
                                  }}
                                />

                                <Typography
                                  sx={{
                                    fontSize: 12,
                                    fontWeight: 700,
                                  }}
                                >
                                  {element.libelle}
                                </Typography>
                              </Stack>

                              <Typography
                                sx={{
                                  fontSize: 12,
                                  fontWeight: 800,
                                }}
                              >
                                {element.nombre}
                              </Typography>
                            </Stack>

                            <Box
                              sx={{
                                height: 8,
                                overflow: 'hidden',
                                borderRadius: 10,
                                bgcolor: 'action.hover',
                              }}
                            >
                              <Box
                                sx={{
                                  width: `${pourcentage}%`,
                                  height: '100%',
                                  borderRadius: 10,
                                  bgcolor: element.couleur,
                                  transition: 'width 0.3s',
                                }}
                              />
                            </Box>
                          </Box>
                        )
                      })}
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
                      Etat des pompes
                    </Typography>

                    <Typography
                      color="text.secondary"
                      sx={{ mt: 0.3, fontSize: 10.5 }}
                    >
                      Repartition des {pompesDashboard.length} equipements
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
                <Card
                  sx={{
                    ...styleCarte,
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 4,
                    },
                  }}
                  onClick={() => setElementActif('Anomalies')}
                >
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
                      Anomalies recentes
                    </Typography>

                    <Stack spacing={1} sx={{ mt: 1.5 }}>
                      {anomaliesRecentes.map((anomalie) => (
                        <Box
                          key={anomalie.id}
                          sx={{
                            p: 1.3,
                            borderRadius: 1.7,
                            border: `1px solid ${couleursEtat.rouge}20`,
                            bgcolor: modeSombre
                              ? `${couleursEtat.rouge}12`
                              : '#fff1f2',
                            cursor: 'pointer',
                            transition: '0.22s',

                            '&:hover': {
                              transform: 'translateX(4px)',
                              borderColor: couleursEtat.rouge,
                            },
                          }}
                          onClick={(event) => {
                            event.stopPropagation()
                            setElementActif('Anomalies')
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
                                bgcolor: couleursEtat.rouge,

                                '& .MuiSvgIcon-root': {
                                  fontSize: 16,
                                },
                              }}
                            >
                              <ReportProblemIcon />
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
                                {anomalie.dateDetection}
                              </Typography>
                            </Box>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>

                <Card
                  sx={{
                    ...styleCarte,
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 4,
                    },
                  }}
                  onClick={() => setElementActif('Interventions')}
                >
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
                      Prochaines interventions planifiées
                    </Typography>

                    <Typography
                      color="text.secondary"
                      sx={{ mt: 0.3, fontSize: 10.5 }}
                    >
                      Interventions à venir
                    </Typography>

                    <Stack spacing={1} sx={{ mt: 1.5 }}>
                      {prochainesInterventions.length === 0 ? (
                        <Typography
                          color="text.secondary"
                          sx={{ py: 2, textAlign: 'center', fontSize: 13 }}
                        >
                          Aucune intervention planifiée
                        </Typography>
                      ) : (
                        prochainesInterventions.map((intervention) => (
                          <Box
                            key={intervention.id}
                            sx={{
                              p: 1.3,
                              border: 1,
                              borderColor: 'divider',
                              borderRadius: 1.7,
                              cursor: 'pointer',
                              transition: '0.22s',

                              '&:hover': {
                                transform: 'translateY(-2px)',
                                borderColor: couleursEtat.bleu,
                              },
                            }}
                            onClick={(event) => {
                              event.stopPropagation()
                              setElementActif('Interventions')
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

                                <Typography
                                  color="text.secondary"
                                  sx={{ mt: 0.3, fontSize: 9 }}
                                >
                                  Prévue le : {convertirEnDate(intervention.datePrevue)?.toLocaleDateString('fr-FR')}
                                </Typography>
                              </Box>

                              <Chip
                                size="small"
                                label="Planifiée"
                                sx={{
                                  height: 19,
                                  fontSize: 8.5,
                                  color: '#3b82f6',
                                  bgcolor: '#3b82f618',
                                }}
                              />
                            </Stack>
                          </Box>
                        ))
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Box>
            </Box>
          ) : (
            <Box sx={{ p: 2.5 }}>
              <Card sx={styleCarte}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                    {elementActif}
                  </Typography>
                  <Typography color="text.secondary">
                    Page en cours de developpement
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  )
}
