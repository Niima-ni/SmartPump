import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react'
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
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import LocationCityIcon from '@mui/icons-material/LocationCity'
import RefreshIcon from '@mui/icons-material/Refresh'
import VisibilityIcon from '@mui/icons-material/Visibility'
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing'
import {
  creerStation,
  listerStations,
  modifierStation,
  supprimerStation,
} from '../api/stationApi'
import {
  listerPompes,
  listerPompesParStation,
} from '../../pompes/api/pompeApi'
import type { Pompe } from '../../pompes/types/pompe.types'
import type {
  EtatStation,
  Station,
  StationRequest,
} from '../types/station.types'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'

interface StationsPageProps {
  utilisateur: UtilisateurConnecte
}

const formulaireInitial: StationRequest = {
  nomStation: '',
  localisation: '',
  capacite: 0,
  etatStation: 'ACTIVE',
}

const informationsEtat: Record<
  EtatStation,
  {
    libelle: string
    couleur: string
    fond: string
  }
> = {
  ACTIVE: {
    libelle: 'Active',
    couleur: '#16a34a',
    fond: '#dcfce7',
  },
  EN_MAINTENANCE: {
    libelle: 'En maintenance',
    couleur: '#2563eb',
    fond: '#dbeafe',
  },
  HORS_SERVICE: {
    libelle: 'Hors service',
    couleur: '#dc2626',
    fond: '#fee2e2',
  },
}

export default function StationsPage({
  utilisateur,
}: StationsPageProps) {
  const estLectureSeule =
    utilisateur.typeUtilisateur === 'AGENT_CONTROLE' ||
    utilisateur.typeUtilisateur === 'TECHNICIEN'

  const [stations, setStations] = useState<Station[]>([])
  const [toutesLesPompes, setToutesLesPompes] =
    useState<Pompe[]>([])
  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] =
    useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [dialogueOuvert, setDialogueOuvert] =
    useState(false)
  const [stationModifieeId, setStationModifieeId] =
    useState<number | null>(null)
  const [formulaire, setFormulaire] =
    useState<StationRequest>(formulaireInitial)
  const [dialoguePompesOuvert, setDialoguePompesOuvert] =
    useState(false)
  const [stationSelectionnee, setStationSelectionnee] =
    useState<Station | null>(null)
  const [pompesStation, setPompesStation] =
    useState<Pompe[]>([])
  const [chargementPompes, setChargementPompes] =
    useState(false)

  const chargerStations = async () => {
    setChargement(true)
    setErreur('')

    try {
      const [stationsRecues, pompesRecues] =
        await Promise.all([
          listerStations(),
          listerPompes(),
        ])

      setStations(stationsRecues)
      setToutesLesPompes(pompesRecues)
    } catch {
      setErreur('Impossible de charger les stations')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    void chargerStations()
  }, [])

  const nombrePompesParStation = useMemo(() => {
    const compteur = new Map<number, number>()

    toutesLesPompes
      .filter((pompe) => pompe.etatPompe !== 'REMPLACEE')
      .forEach((pompe) => {
        compteur.set(
          pompe.stationId,
          (compteur.get(pompe.stationId) ?? 0) + 1,
        )
      })

    return compteur
  }, [toutesLesPompes])

  const stationsFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase()

    if (!terme) {
      return stations
    }

    return stations.filter((station) =>
      [
        station.nomStation,
        station.etatStation,
      ].some((valeur) =>
        valeur.toLowerCase().includes(terme),
      ),
    )
  }, [stations, recherche])

  const obtenirUrlPhoto = (photoUrl: string | null) => {
    if (!photoUrl) {
      return null
    }

    if (photoUrl.startsWith('http')) {
      return photoUrl
    }

    return `http://localhost:8080${photoUrl}`
  }

  const ouvrirAjout = () => {
    if (estLectureSeule) {
      return
    }

    setStationModifieeId(null)
    setFormulaire(formulaireInitial)
    setErreur('')
    setMessage('')
    setDialogueOuvert(true)
  }

  const ouvrirModification = (station: Station) => {
    if (estLectureSeule) {
      return
    }

    setStationModifieeId(station.id)

    setFormulaire({
      nomStation: station.nomStation,
      localisation: station.localisation,
      capacite: station.capacite,
      etatStation: station.etatStation,
    })

    setErreur('')
    setMessage('')
    setDialogueOuvert(true)
  }

  const fermerDialogue = () => {
    if (!enregistrement) {
      setDialogueOuvert(false)
    }
  }

  const changerChamp = <K extends keyof StationRequest>(
    champ: K,
    valeur: StationRequest[K],
  ) => {
    setFormulaire((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }))
  }

  const soumettre = async (event: FormEvent) => {
    event.preventDefault()

    if (estLectureSeule) {
      return
    }

    setErreur('')
    setMessage('')
    setEnregistrement(true)

    try {
      if (stationModifieeId === null) {
        await creerStation(formulaire)
        setMessage('Station ajoutée avec succès')
      } else {
        await modifierStation(
          stationModifieeId,
          formulaire,
        )
        setMessage('Station modifiée avec succès')
      }

      setDialogueOuvert(false)
      await chargerStations()
    } catch {
      setErreur(
        "L'enregistrement de la station a échoué",
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const voirPompes = async (station: Station) => {
    setStationSelectionnee(station)
    setPompesStation([])
    setChargementPompes(true)
    setErreur('')
    setDialoguePompesOuvert(true)

    try {
      const pompes = await listerPompesParStation(station.id)
      setPompesStation(pompes)
    } catch {
      setErreur(
        'Impossible de charger les pompes de cette station',
      )
      setDialoguePompesOuvert(false)
    } finally {
      setChargementPompes(false)
    }
  }

  const demanderSuppression = async (
    station: Station,
  ) => {
    if (estLectureSeule) {
      return
    }

    const confirmation = window.confirm(
      `Voulez-vous supprimer la station ${station.nomStation} ?`,
    )

    if (!confirmation) {
      return
    }

    setErreur('')
    setMessage('')

    try {
      await supprimerStation(station.id)
      setMessage('Station supprimée avec succès')
      await chargerStations()
    } catch {
      setErreur(
        'Suppression impossible. Vérifiez que la station ne contient aucune pompe.',
      )
    }
  }

  return (
    <Box>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 2.5,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{
            alignItems: {
              xs: 'stretch',
              md: 'center',
            },
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <LocationCityIcon color="primary" />

              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                Gestion des stations
              </Typography>

              {estLectureSeule && (
                <Chip
                  size="small"
                  label="Lecture seule"
                  color="info"
                  sx={{ ml: 1, height: 22, fontSize: 9 }}
                />
              )}
            </Stack>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.4, fontSize: 11 }}
            >
              {estLectureSeule
                ? 'Consultez les stations de pompage et leurs pompes.'
                : 'Consultez et gérez les stations de pompage.'}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Tooltip title="Actualiser">
              <IconButton
                onClick={() => void chargerStations()}
                sx={{
                  border: 1,
                  borderColor: 'divider',
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>

            {!estLectureSeule && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={ouvrirAjout}
              >
                Ajouter une station
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      {erreur && (
        <Alert
          severity="error"
          onClose={() => setErreur('')}
          sx={{ mb: 2 }}
        >
          {erreur}
        </Alert>
      )}

      {message && (
        <Alert
          severity="success"
          onClose={() => setMessage('')}
          sx={{ mb: 2 }}
        >
          {message}
        </Alert>
      )}

      <Paper
        variant="outlined"
        sx={{
          p: 1.5,
          mb: 2,
          borderRadius: 2.5,
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Rechercher par nom ou état..."
          value={recherche}
          onChange={(event) =>
            setRecherche(event.target.value)
          }
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon
                    color="action"
                    sx={{ fontSize: 20 }}
                  />
                </InputAdornment>
              ),
            },
          }}
        />
      </Paper>

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          borderRadius: 2.5,
          overflow: 'hidden',
        }}
      >
        {chargement ? (
          <Box
            sx={{
              minHeight: 260,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Stack
              spacing={1.5}
              sx={{ alignItems: 'center' }}
            >
              <CircularProgress size={35} />

              <Typography
                color="text.secondary"
                sx={{ fontSize: 12 }}
              >
                Chargement des stations...
              </Typography>
            </Stack>
          </Box>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell sx={{ fontWeight: 800 }}>
                  Station
                </TableCell>

                <TableCell sx={{ fontWeight: 800 }}>
                  Nombre de pompes
                </TableCell>

                <TableCell sx={{ fontWeight: 800 }}>
                  Capacité
                </TableCell>

                <TableCell sx={{ fontWeight: 800 }}>
                  État
                </TableCell>

                <TableCell
                  align="right"
                  sx={{ fontWeight: 800 }}
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {stationsFiltrees.map((station) => {
                const etat =
                  informationsEtat[station.etatStation]

                return (
                  <TableRow
                    key={station.id}
                    hover
                    sx={{
                      '&:last-child td': {
                        borderBottom: 0,
                      },
                    }}
                  >
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: 'primary.main',
                        }}
                      >
                        {station.nomStation}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                        {nombrePompesParStation.get(station.id) ?? 0}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 11 }}>
                        {station.capacite} m³/h
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={etat.libelle}
                        sx={{
                          height: 23,
                          fontSize: 9,
                          fontWeight: 700,
                          color: etat.couleur,
                          bgcolor: etat.fond,
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Tooltip title="Voir les pompes">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() =>
                            void voirPompes(station)
                          }
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {!estLectureSeule && (
                        <>
                          <Tooltip title="Modifier">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() =>
                                ouvrirModification(station)
                              }
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() =>
                                void demanderSuppression(station)
                              }
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}

              {stationsFiltrees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Box
                      sx={{
                        py: 6,
                        textAlign: 'center',
                      }}
                    >
                      <LocationCityIcon
                        sx={{
                          fontSize: 45,
                          color: 'text.disabled',
                        }}
                      />

                      <Typography
                        color="text.secondary"
                        sx={{ mt: 1, fontSize: 12 }}
                      >
                        Aucune station trouvée
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      {/* Dialogue d'ajout/modification de station */}
      <Dialog
        open={dialogueOuvert}
        onClose={fermerDialogue}
        fullWidth
        maxWidth="sm"
        component="form"
        onSubmit={soumettre}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {stationModifieeId === null
            ? 'Ajouter une station'
            : 'Modifier la station'}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <TextField
              required
              label="Nom de la station"
              value={formulaire.nomStation}
              onChange={(event) =>
                changerChamp(
                  'nomStation',
                  event.target.value,
                )
              }
              disabled={estLectureSeule}
            />

            <TextField
              required
              label="Localisation"
              value={formulaire.localisation}
              onChange={(event) =>
                changerChamp(
                  'localisation',
                  event.target.value,
                )
              }
              disabled={estLectureSeule}
            />

            <TextField
              required
              type="number"
              label="Capacité"
              value={formulaire.capacite}
              onChange={(event) =>
                changerChamp(
                  'capacite',
                  Number(event.target.value),
                )
              }
              slotProps={{
                htmlInput: {
                  min: 0.1,
                  step: 0.1,
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      m³/h
                    </InputAdornment>
                  ),
                },
              }}
              disabled={estLectureSeule}
            />

            <TextField
              required
              select
              label="État"
              value={formulaire.etatStation}
              onChange={(event) =>
                changerChamp(
                  'etatStation',
                  event.target.value as EtatStation,
                )
              }
              disabled={estLectureSeule}
            >
              {Object.entries(informationsEtat).map(
                ([valeur, information]) => (
                  <MenuItem key={valeur} value={valeur}>
                    {information.libelle}
                  </MenuItem>
                ),
              )}
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={fermerDialogue}
            disabled={enregistrement}
            color="inherit"
          >
            {estLectureSeule ? 'Fermer' : 'Annuler'}
          </Button>

          {!estLectureSeule && (
            <Button
              type="submit"
              variant="contained"
              disabled={enregistrement}
              startIcon={
                enregistrement ? (
                  <CircularProgress
                    size={17}
                    color="inherit"
                  />
                ) : undefined
              }
            >
              {enregistrement
                ? 'Enregistrement...'
                : stationModifieeId === null
                  ? 'Ajouter'
                  : 'Enregistrer'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Dialogue pour afficher les pompes d'une station */}
      <Dialog
        open={dialoguePompesOuvert}
        onClose={() => setDialoguePompesOuvert(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center' }}
          >
            <PrecisionManufacturingIcon color="primary" />
            <Typography>
              Pompes de la station :{' '}
              {stationSelectionnee?.nomStation}
            </Typography>
          </Stack>
        </DialogTitle>

        <DialogContent dividers>
          {chargementPompes ? (
            <Box
              sx={{
                minHeight: 200,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Stack
                spacing={1.5}
                sx={{ alignItems: 'center' }}
              >
                <CircularProgress size={35} />
                <Typography
                  color="text.secondary"
                  sx={{ fontSize: 12 }}
                >
                  Chargement des pompes...
                </Typography>
              </Stack>
            </Box>
          ) : pompesStation.length === 0 ? (
            <Box
              sx={{
                py: 4,
                textAlign: 'center',
              }}
            >
              <PrecisionManufacturingIcon
                sx={{
                  fontSize: 45,
                  color: 'text.disabled',
                }}
              />
              <Typography
                color="text.secondary"
                sx={{ mt: 1, fontSize: 12 }}
              >
                Aucune pompe associée à cette station
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>
                      Photo
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      Nom
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      Marque
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      Modèle
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      Débit
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      État
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pompesStation.map((pompe) => (
                    <TableRow key={pompe.id}>
                      <TableCell>
                        <Box
                          sx={{
                            width: 60,
                            height: 48,
                            borderRadius: 1.5,
                            bgcolor: 'action.hover',
                            border: 1,
                            borderColor: 'divider',
                            overflow: 'hidden',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          {pompe.photoUrl ? (
                            <Box
                              component="img"
                              src={obtenirUrlPhoto(pompe.photoUrl) ?? ''}
                              alt={pompe.nomPompe}
                              sx={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <PrecisionManufacturingIcon
                              sx={{
                                fontSize: 26,
                                color: 'text.disabled',
                              }}
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>
                        {pompe.nomPompe}
                      </TableCell>
                      <TableCell>{pompe.marque}</TableCell>
                      <TableCell>{pompe.modele}</TableCell>
                      <TableCell>
                        {pompe.debitNominal} m³/h
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={pompe.etatPompe}
                          color={
                            pompe.etatPompe === 'FONCTIONNELLE'
                              ? 'success'
                              : pompe.etatPompe === 'EN_MAINTENANCE'
                                ? 'warning'
                                : 'error'
                          }
                          sx={{ height: 23, fontSize: 9 }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setDialoguePompesOuvert(false)}
            variant="contained"
          >
            Fermer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}