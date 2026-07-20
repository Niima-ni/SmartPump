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
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing'
import RefreshIcon from '@mui/icons-material/Refresh'
import {
  creerPompe,
  listerPompes,
  listerStations,
  modifierPompe,
  supprimerPompe,
} from '../api/pompeApi'
import type {
  EtatPompe,
  Pompe,
  PompeRequest,
  Station,
} from '../types/pompe.types'

const formulaireInitial: PompeRequest = {
  numeroPompe: '',
  nomPompe: '',
  marque: '',
  modele: '',
  dateInstallation: '',
  etatPompe: 'FONCTIONNELLE',
  dureeFonctionnement: 0,
  debit: 0,
  stationId: 0,
}

const informationsEtat: Record<
  EtatPompe,
  {
    libelle: string
    couleur: string
    fond: string
  }
> = {
  FONCTIONNELLE: {
    libelle: 'Fonctionnelle',
    couleur: '#16a34a',
    fond: '#dcfce7',
  },
  A_SURVEILLER: {
    libelle: 'À surveiller',
    couleur: '#ea580c',
    fond: '#ffedd5',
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

export default function PompesPage() {
  const [pompes, setPompes] = useState<Pompe[]>([])
  const [stations, setStations] = useState<Station[]>([])
  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] =
    useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [dialogueOuvert, setDialogueOuvert] =
    useState(false)
  const [pompeModifieeId, setPompeModifieeId] =
    useState<number | null>(null)
  const [formulaire, setFormulaire] =
    useState<PompeRequest>(formulaireInitial)

  const chargerDonnees = async () => {
    setChargement(true)
    setErreur('')

    try {
      const [pompesRecues, stationsRecues] =
        await Promise.all([
          listerPompes(),
          listerStations(),
        ])

      setPompes(pompesRecues)
      setStations(stationsRecues)
    } catch {
      setErreur(
        'Impossible de charger les pompes et les stations',
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    void chargerDonnees()
  }, [])

  const pompesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase()

    if (!terme) {
      return pompes
    }

    return pompes.filter((pompe) =>
      [
        pompe.numeroPompe,
        pompe.nomPompe,
        pompe.marque,
        pompe.modele,
        pompe.nomStation,
        pompe.etatPompe,
      ].some((valeur) =>
        valeur.toLowerCase().includes(terme),
      ),
    )
  }, [pompes, recherche])

  const ouvrirAjout = () => {
    setPompeModifieeId(null)
    setFormulaire({
      ...formulaireInitial,
      stationId: stations[0]?.id ?? 0,
    })
    setErreur('')
    setMessage('')
    setDialogueOuvert(true)
  }

  const ouvrirModification = (pompe: Pompe) => {
    setPompeModifieeId(pompe.id)

    setFormulaire({
      numeroPompe: pompe.numeroPompe,
      nomPompe: pompe.nomPompe,
      marque: pompe.marque,
      modele: pompe.modele,
      dateInstallation: pompe.dateInstallation,
      etatPompe: pompe.etatPompe,
      dureeFonctionnement:
        pompe.dureeFonctionnement,
      debit: pompe.debit,
      stationId: pompe.stationId,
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

  const changerChamp = <K extends keyof PompeRequest>(
    champ: K,
    valeur: PompeRequest[K],
  ) => {
    setFormulaire((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }))
  }

  const soumettre = async (event: FormEvent) => {
    event.preventDefault()
    setErreur('')
    setMessage('')

    if (formulaire.stationId <= 0) {
      setErreur('Veuillez sélectionner une station')
      return
    }

    setEnregistrement(true)

    try {
      if (pompeModifieeId === null) {
        await creerPompe(formulaire)
        setMessage('Pompe ajoutée avec succès')
      } else {
        await modifierPompe(
          pompeModifieeId,
          formulaire,
        )
        setMessage('Pompe modifiée avec succès')
      }

      setDialogueOuvert(false)
      await chargerDonnees()
    } catch {
      setErreur(
        "L'enregistrement de la pompe a échoué",
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const demanderSuppression = async (
    pompe: Pompe,
  ) => {
    const confirmation = window.confirm(
      `Voulez-vous supprimer la pompe ${pompe.numeroPompe} ?`,
    )

    if (!confirmation) {
      return
    }

    setErreur('')
    setMessage('')

    try {
      await supprimerPompe(pompe.id)
      setMessage('Pompe supprimée avec succès')
      await chargerDonnees()
    } catch {
      setErreur('La suppression de la pompe a échoué')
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
              <PrecisionManufacturingIcon
                color="primary"
              />

              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                Gestion des pompes
              </Typography>
            </Stack>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.4, fontSize: 11 }}
            >
              Consultez et gérez les équipements des
              stations de pompage.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Tooltip title="Actualiser">
              <IconButton
                onClick={() => void chargerDonnees()}
                sx={{
                  border: 1,
                  borderColor: 'divider',
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={ouvrirAjout}
              disabled={stations.length === 0}
            >
              Ajouter une pompe
            </Button>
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

      {stations.length === 0 && !chargement && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Vous devez créer une station avant d’ajouter
          une pompe.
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
          placeholder="Rechercher par numéro, nom, marque, modèle ou station..."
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
                Chargement des pompes...
              </Typography>
            </Stack>
          </Box>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: 'action.hover',
                }}
              >
                <TableCell sx={{ fontWeight: 800 }}>
                  Numéro
                </TableCell>

                <TableCell sx={{ fontWeight: 800 }}>
                  Pompe
                </TableCell>

                <TableCell sx={{ fontWeight: 800 }}>
                  Marque / Modèle
                </TableCell>

                <TableCell sx={{ fontWeight: 800 }}>
                  Station
                </TableCell>

                <TableCell sx={{ fontWeight: 800 }}>
                  Débit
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
              {pompesFiltrees.map((pompe) => {
                const etat =
                  informationsEtat[pompe.etatPompe]

                return (
                  <TableRow
                    key={pompe.id}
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
                        {pompe.numeroPompe}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {pompe.nomPompe}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        sx={{ fontSize: 10 }}
                      >
                        Installée le{' '}
                        {pompe.dateInstallation}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 11 }}>
                        {pompe.marque}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        sx={{ fontSize: 10 }}
                      >
                        {pompe.modele}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 11 }}>
                        {pompe.nomStation}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 11 }}>
                        {pompe.debit} m³/h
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
                      <Tooltip title="Modifier">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() =>
                            ouvrirModification(pompe)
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
                            void demanderSuppression(
                              pompe,
                            )
                          }
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                )
              })}

              {pompesFiltrees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Box
                      sx={{
                        py: 6,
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
                        Aucune pompe trouvée
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      <Dialog
        open={dialogueOuvert}
        onClose={fermerDialogue}
        fullWidth
        maxWidth="md"
        component="form"
        onSubmit={soumettre}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {pompeModifieeId === null
            ? 'Ajouter une pompe'
            : 'Modifier la pompe'}
        </DialogTitle>

        <DialogContent dividers>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
              },
              gap: 2,
              pt: 0.5,
            }}
          >
            <TextField
              required
              label="Numéro de la pompe"
              value={formulaire.numeroPompe}
              onChange={(event) =>
                changerChamp(
                  'numeroPompe',
                  event.target.value,
                )
              }
            />

            <TextField
              required
              label="Nom de la pompe"
              value={formulaire.nomPompe}
              onChange={(event) =>
                changerChamp(
                  'nomPompe',
                  event.target.value,
                )
              }
            />

            <TextField
              required
              label="Marque"
              value={formulaire.marque}
              onChange={(event) =>
                changerChamp(
                  'marque',
                  event.target.value,
                )
              }
            />

            <TextField
              required
              label="Modèle"
              value={formulaire.modele}
              onChange={(event) =>
                changerChamp(
                  'modele',
                  event.target.value,
                )
              }
            />

            <TextField
              required
              type="date"
              label="Date d’installation"
              value={formulaire.dateInstallation}
              onChange={(event) =>
                changerChamp(
                  'dateInstallation',
                  event.target.value,
                )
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
              label="État"
              value={formulaire.etatPompe}
              onChange={(event) =>
                changerChamp(
                  'etatPompe',
                  event.target.value as EtatPompe,
                )
              }
            >
              {Object.entries(informationsEtat).map(
                ([valeur, information]) => (
                  <MenuItem key={valeur} value={valeur}>
                    {information.libelle}
                  </MenuItem>
                ),
              )}
            </TextField>

            <TextField
              required
              type="number"
              label="Durée de fonctionnement"
              value={formulaire.dureeFonctionnement}
              onChange={(event) =>
                changerChamp(
                  'dureeFonctionnement',
                  Number(event.target.value),
                )
              }
              slotProps={{
                htmlInput: {
                  min: 0,
                  step: 0.1,
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      heures
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              required
              type="number"
              label="Débit"
              value={formulaire.debit}
              onChange={(event) =>
                changerChamp(
                  'debit',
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
            />

            <TextField
              required
              select
              label="Station"
              value={formulaire.stationId}
              onChange={(event) =>
                changerChamp(
                  'stationId',
                  Number(event.target.value),
                )
              }
              sx={{
                gridColumn: {
                  xs: 'auto',
                  sm: '1 / -1',
                },
              }}
            >
              {stations.map((station) => (
                <MenuItem
                  key={station.id}
                  value={station.id}
                >
                  {station.nomStation} —{' '}
                  {station.localisation}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={fermerDialogue}
            disabled={enregistrement}
            color="inherit"
          >
            Annuler
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={enregistrement}
            startIcon={
              enregistrement
                ? <CircularProgress
                    size={17}
                    color="inherit"
                  />
                : undefined
            }
          >
            {enregistrement
              ? 'Enregistrement...'
              : pompeModifieeId === null
                ? 'Ajouter'
                : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}