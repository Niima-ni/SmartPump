import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from '@mui/material'
import DoneAllIcon from '@mui/icons-material/DoneAll'
import NotificationsIcon from '@mui/icons-material/Notifications'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import AssignmentIcon from '@mui/icons-material/Assignment'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'
import {
  marquerNotificationCommeLue,
  marquerToutesCommeLues,
  obtenirNotifications,
} from '../api/notificationApi'
import type {
  Notification,
  TypeNotification,
} from '../types/notification.types'

interface NotificationsPageProps {
  utilisateur: UtilisateurConnecte
  onNombreNonLuChange?: (nombre: number) => void
}

const typesAvertissement: TypeNotification[] = [
  'POMPE_SEUIL_APPROCHE',
  'POMPE_SEUIL_CRITIQUE',
  'POMPE_SEUIL_ATTEINT',
  'INTERVENTION_PROCHE',
  'INTERVENTION_EN_RETARD',
  'TOURNEE_PROCHE',
  'TOURNEE_EN_RETARD',
  'ANOMALIE_SIGNALEE',
]

function obtenirCouleur(
  type: TypeNotification,
): 'error' | 'warning' | 'info' | 'success' {
  if (
    type === 'POMPE_SEUIL_ATTEINT' ||
    type === 'INTERVENTION_EN_RETARD' ||
    type === 'TOURNEE_EN_RETARD'
  ) {
    return 'error'
  }

  if (
    type === 'POMPE_SEUIL_APPROCHE' ||
    type === 'POMPE_SEUIL_CRITIQUE' ||
    type === 'INTERVENTION_PROCHE' ||
    type === 'TOURNEE_PROCHE' ||
    type === 'ANOMALIE_SIGNALEE'
  ) {
    return 'warning'
  }

  if (
    type === 'INTERVENTION_TERMINEE' ||
    type === 'TOURNEE_TERMINEE'
  ) {
    return 'success'
  }

  return 'info'
}

function obtenirIcone(type: TypeNotification) {
  if (typesAvertissement.includes(type)) {
    return <WarningAmberIcon />
  }

  if (
    type === 'INTERVENTION_TERMINEE' ||
    type === 'TOURNEE_TERMINEE'
  ) {
    return <CheckCircleIcon />
  }

  if (
    type === 'INTERVENTION_AFFECTEE' ||
    type === 'TOURNEE_AFFECTEE'
  ) {
    return <AssignmentIcon />
  }

  return <NotificationsIcon />
}

function formaterDate(date: unknown): string {
  if (date === null || date === undefined || date === '') {
    return 'Date indisponible'
  }

  let dateConvertie: Date

  if (Array.isArray(date)) {
    const [
      annee,
      mois,
      jour,
      heure = 0,
      minute = 0,
      seconde = 0,
    ] = date

    dateConvertie = new Date(
      Number(annee),
      Number(mois) - 1,
      Number(jour),
      Number(heure),
      Number(minute),
      Number(seconde),
    )
  } else {
    const valeur =
      typeof date === 'string'
        ? date.trim().replace(' ', 'T')
        : date

    dateConvertie = new Date(
      valeur as string | number,
    )
  }

  if (Number.isNaN(dateConvertie.getTime())) {
    return 'Date indisponible'
  }

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(dateConvertie)
}

export default function NotificationsPage({
  utilisateur,
  onNombreNonLuChange,
}: NotificationsPageProps) {
  const [notifications, setNotifications] =
    useState<Notification[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [traitement, setTraitement] = useState(false)

  const actualiserCompteur = useCallback(
    (liste: Notification[]) => {
      const nombre = liste.filter(
        (notification) => !notification.lue,
      ).length

      onNombreNonLuChange?.(nombre)
    },
    [onNombreNonLuChange],
  )

  const charger = useCallback(async () => {
    setChargement(true)
    setErreur('')

    try {
      const resultat = await obtenirNotifications(
        utilisateur.id,
      )

      setNotifications(resultat)
      actualiserCompteur(resultat)
    } catch {
      setErreur(
        'Impossible de charger les notifications',
      )
    } finally {
      setChargement(false)
    }
  }, [actualiserCompteur, utilisateur.id])

  useEffect(() => {
    void charger()
  }, [charger])

  const lireNotification = async (
    notification: Notification,
  ) => {
    if (notification.lue) {
      return
    }

    try {
      const notificationModifiee =
        await marquerNotificationCommeLue(
          notification.id,
          utilisateur.id,
        )

      const nouvelleListe = notifications.map(
        (element) =>
          element.id === notification.id
            ? notificationModifiee
            : element,
      )

      setNotifications(nouvelleListe)
      actualiserCompteur(nouvelleListe)
    } catch {
      setErreur(
        'Impossible de marquer la notification comme lue',
      )
    }
  }

  const toutLire = async () => {
    setTraitement(true)
    setErreur('')

    try {
      await marquerToutesCommeLues(utilisateur.id)

      const nouvelleListe = notifications.map(
        (notification) => ({
          ...notification,
          lue: true,
        }),
      )

      setNotifications(nouvelleListe)
      actualiserCompteur(nouvelleListe)
    } catch {
      setErreur(
        'Impossible de marquer toutes les notifications comme lues',
      )
    } finally {
      setTraitement(false)
    }
  }

  const nombreNonLu = notifications.filter(
    (notification) => !notification.lue,
  ).length

  if (chargement) {
    return (
      <Box
        sx={{
          minHeight: 250,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ p: 2.5 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 2.5,
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800 }}
          >
            Notifications
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 0.4, fontSize: 13 }}
          >
            {nombreNonLu === 0
              ? 'Aucune nouvelle notification'
              : `${nombreNonLu} notification(s) non lue(s)`}
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<DoneAllIcon />}
          disabled={
            nombreNonLu === 0 || traitement
          }
          onClick={() => void toutLire()}
        >
          Tout marquer comme lu
        </Button>
      </Stack>

      {erreur && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {erreur}
        </Alert>
      )}

      {notifications.length === 0 ? (
        <Card variant="outlined">
          <CardContent
            sx={{
              py: 7,
              textAlign: 'center',
            }}
          >
            <NotificationsIcon
              sx={{
                mb: 1,
                fontSize: 48,
                color: 'text.disabled',
              }}
            />

            <Typography sx={{ fontWeight: 700 }}>
              Aucune notification
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.5, fontSize: 13 }}
            >
              Les affectations et avertissements apparaitront ici.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.2}>
          {notifications.map((notification) => {
            const couleur = obtenirCouleur(
              notification.typeNotification,
            )

            return (
              <Card
                key={notification.id}
                variant="outlined"
                onClick={() =>
                  void lireNotification(notification)
                }
                sx={{
                  cursor: notification.lue
                    ? 'default'
                    : 'pointer',
                  borderLeft: 4,
                  borderLeftColor: `${couleur}.main`,
                  bgcolor: notification.lue
                    ? 'background.paper'
                    : 'action.hover',
                  transition: '0.2s',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: 2,
                  },
                }}
              >
                <CardContent sx={{ p: 2 }}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'flex-start' }}
                  >
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        flexShrink: 0,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        color: `${couleur}.main`,
                        bgcolor: `${couleur}.light`,
                      }}
                    >
                      {obtenirIcone(
                        notification.typeNotification,
                      )}
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: notification.lue
                              ? 600
                              : 800,
                          }}
                        >
                          {notification.titre}
                        </Typography>

                        {!notification.lue && (
                          <Chip
                            label="Nouvelle"
                            color="error"
                            size="small"
                            sx={{
                              height: 21,
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          />
                        )}
                      </Stack>

                      <Typography
                        color="text.secondary"
                        sx={{ mt: 0.5, fontSize: 13 }}
                      >
                        {notification.message}
                      </Typography>

                      <Divider sx={{ my: 1 }} />

                      <Typography
                        color="text.secondary"
                        sx={{ fontSize: 11 }}
                      >
                        {formaterDate(
                          notification.dateCreation,
                        )}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            )
          })}
        </Stack>
      )}
    </Box>
  )
}