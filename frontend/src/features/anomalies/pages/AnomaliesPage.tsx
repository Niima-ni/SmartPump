import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import BuildIcon from '@mui/icons-material/Build'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import RefreshIcon from '@mui/icons-material/Refresh'
import axios from 'axios'
import { api } from '../../../services/api'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'
import {
  creerIntervention,
} from '../../interventions/api/interventionApi'
import type {
  InterventionCreationRequest,
} from '../../interventions/types/intervention.types'
import {
  obtenirAnomalies,
} from '../api/anomalieApi'
import type {
  Anomalie,
  GraviteAnomalie,
} from '../types/anomalie.types'

interface AnomaliesPageProps {
  utilisateur: UtilisateurConnecte
}

interface Technicien {
  id: number
  nom: string
  prenom: string
  email: string
  typeUtilisateur: string
  actif: boolean
}

const couleurGravite: Record<
  GraviteAnomalie,
  'success' | 'info' | 'warning' | 'error'
> = {
  FAIBLE: 'success',
  MOYENNE: 'info',
  ELEVEE: 'warning',
  CRITIQUE: 'error',
}

function dateDemain() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setMinutes(
    date.getMinutes() - date.getTimezoneOffset(),
  )

  return date.toISOString().slice(0, 16)
}

function formaterDate(date: unknown): string {
  if (
    date === null
    || date === undefined
    || date === ''
  ) {
    return 'Date non renseignée'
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
    dateConvertie = new Date(
      typeof date === 'string'
        ? date.trim().replace(' ', 'T')
        : date as number,
    )
  }

  if (Number.isNaN(dateConvertie.getTime())) {
    return 'Date non renseignée'
  }

  return dateConvertie.toLocaleString('fr-FR')
}

export default function AnomaliesPage({
  utilisateur,
}: AnomaliesPageProps) {
  const [anomalies, setAnomalies] =
    useState<Anomalie[]>([])
  const [techniciens, setTechniciens] =
    useState<Technicien[]>([])
  const [chargement, setChargement] = useState(true)
  const [traitement, setTraitement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')
  const [anomalieSelectionnee, setAnomalieSelectionnee] =
    useState<Anomalie | null>(null)

  const [intervention, setIntervention] =
    useState<InterventionCreationRequest>({
      titre: '',
      description: '',
      datePrevue: dateDemain(),
      pompeId: 0,
      technicienId: 0,
      createurId: utilisateur.id,
      anomalieId: undefined,
    })

  const charger = async () => {
    setChargement(true)
    setErreur('')

    try {
      const [anomaliesRecues, utilisateursRecus] =
        await Promise.all([
          obtenirAnomalies(false),
          api.get<Technicien[]>('/utilisateurs'),
        ])

      setAnomalies(anomaliesRecues)

      setTechniciens(
        utilisateursRecus.data.filter(
          (personne) =>
            personne.typeUtilisateur === 'TECHNICIEN' &&
            personne.actif,
        ),
      )
    } catch {
      setErreur(
        'Impossible de charger les anomalies',
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    void charger()
  }, [])

  const anomaliesTriees = useMemo(
    () =>
      [...anomalies].sort((a, b) => {
        if (a.statut === 'TRAITEE') return 1
        if (b.statut === 'TRAITEE') return -1

        return (
          new Date(b.dateDetection).getTime() -
          new Date(a.dateDetection).getTime()
        )
      }),
    [anomalies],
  )

  const ouvrirPlanification = (anomalie: Anomalie) => {
    setAnomalieSelectionnee(anomalie)
    setErreur('')
    setSucces('')

    setIntervention({
      titre: `Maintenance ${anomalie.numeroPompe} - ${anomalie.titre}`,
      description:
        `${anomalie.description}\n\n` +
        `Gravite : ${anomalie.gravite}`,
      datePrevue: dateDemain(),
      pompeId: anomalie.pompeId,
      technicienId: techniciens[0]?.id ?? 0,
      createurId: utilisateur.id,
      anomalieId: anomalie.id,
    })
  }

  const fermerDialogue = () => {
    if (!traitement) {
      setAnomalieSelectionnee(null)
    }
  }

  const planifier = async () => {
    if (!anomalieSelectionnee) {
      return
    }

    if (intervention.technicienId <= 0) {
      setErreur('Veuillez selectionner un technicien')
      return
    }

    if (!intervention.datePrevue) {
      setErreur('La date prevue est obligatoire')
      return
    }

    setTraitement(true)
    setErreur('')

    try {
      await creerIntervention(intervention)

      setAnomalieSelectionnee(null)
      setSucces(
        'Intervention planifiee et technicien notifie.',
      )

      await charger()
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ??
            "Impossible de planifier l'intervention",
        )
      } else {
        setErreur(
          "Impossible de planifier l'intervention",
        )
      }
    } finally {
      setTraitement(false)
    }
  }

  
  return (
    <Box sx={{ p: 2.5 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 2,
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800 }}
          >
            Anomalies
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 0.4, fontSize: 12 }}
          >
            Consultez les anomalies et planifiez les interventions.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => void charger()}
        >
          Actualiser
        </Button>
      </Stack>

      {erreur && (
        <Alert
          severity="error"
          onClose={() => setErreur('')}
          sx={{ mb: 2 }}
        >
          {erreur}
        </Alert>
      )}

      {succes && (
        <Alert
          severity="success"
          onClose={() => setSucces('')}
          sx={{ mb: 2 }}
        >
          {succes}
        </Alert>
      )}

      {chargement ? (
        <Box
          sx={{
            minHeight: 250,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <CircularProgress />
        </Box>
      ) : anomaliesTriees.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{ p: 6, textAlign: 'center' }}
        >
          <CheckCircleIcon
            color="success"
            sx={{ fontSize: 48 }}
          />

          <Typography sx={{ mt: 1, fontWeight: 700 }}>
            Aucune anomalie
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={1.5}>
          {anomaliesTriees.map((anomalie) => (
            <Paper
              key={anomalie.id}
              variant="outlined"
              sx={{
                p: 2,
                borderLeft: 5,
                borderLeftColor:
                  `${couleurGravite[anomalie.gravite]}.main`,
                opacity:
                  anomalie.statut === 'TRAITEE'
                    ? 0.65
                    : 1,
              }}
            >
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                sx={{
                  justifyContent: 'space-between',
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      mb: 1,
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    <WarningAmberIcon
                      color={
                        couleurGravite[
                          anomalie.gravite
                        ]
                      }
                    />

                    <Typography
                      sx={{ fontWeight: 800 }}
                    >
                      {anomalie.titre}
                    </Typography>

                    <Chip
                      size="small"
                      label={anomalie.gravite}
                      color={
                        couleurGravite[
                          anomalie.gravite
                        ]
                      }
                    />

                    <Chip
                      size="small"
                      variant="outlined"
                      label={anomalie.statut.replaceAll(
                        '_',
                        ' ',
                      )}
                    />
                  </Stack>

                  <Typography sx={{ fontSize: 13 }}>
                    {anomalie.description}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    sx={{ mt: 1, fontSize: 11 }}
                  >
                    Pompe : {anomalie.numeroPompe} —{' '}
                    {anomalie.nomPompe}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    sx={{ fontSize: 11 }}
                  >
                    Détection : {formaterDate(anomalie.dateDetection)}
                  </Typography>
                </Box>

                {anomalie.statut !== 'TRAITEE' && (
                  <Stack
                    direction={{ xs: 'row', md: 'column' }}
                    spacing={1}
                  >
                    {anomalie.statut === 'NOUVELLE' && (
                      <Button
                        variant="contained"
                        startIcon={<BuildIcon />}
                        onClick={() =>
                          ouvrirPlanification(anomalie)
                        }
                      >
                        Planifier
                      </Button>
                    )}

                  
                  </Stack>
                )}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      <Dialog
        open={anomalieSelectionnee !== null}
        onClose={fermerDialogue}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Planifier une intervention
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <TextField
              required
              label="Titre"
              value={intervention.titre}
              onChange={(event) =>
                setIntervention((ancien) => ({
                  ...ancien,
                  titre: event.target.value,
                }))
              }
            />

            <TextField
              required
              multiline
              minRows={4}
              label="Description"
              value={intervention.description}
              onChange={(event) =>
                setIntervention((ancien) => ({
                  ...ancien,
                  description: event.target.value,
                }))
              }
            />

            <TextField
              required
              type="datetime-local"
              label="Date prevue"
              value={intervention.datePrevue}
              onChange={(event) =>
                setIntervention((ancien) => ({
                  ...ancien,
                  datePrevue: event.target.value,
                }))
              }
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
            />

            <TextField
              required
              select
              label="Technicien"
              value={intervention.technicienId}
              onChange={(event) =>
                setIntervention((ancien) => ({
                  ...ancien,
                  technicienId: Number(
                    event.target.value,
                  ),
                }))
              }
            >
              {techniciens.map((technicien) => (
                <MenuItem
                  key={technicien.id}
                  value={technicien.id}
                >
                  {technicien.prenom}{' '}
                  {technicien.nom}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="inherit"
            onClick={fermerDialogue}
            disabled={traitement}
          >
            Annuler
          </Button>

          <Button
            variant="contained"
            onClick={() => void planifier()}
            disabled={
              traitement || techniciens.length === 0
            }
            startIcon={
              traitement ? (
                <CircularProgress
                  size={17}
                  color="inherit"
                />
              ) : (
                <BuildIcon />
              )
            }
          >
            Planifier l’intervention
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}