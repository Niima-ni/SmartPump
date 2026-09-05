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
import VisibilityIcon from '@mui/icons-material/Visibility'
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing'
import RefreshIcon from '@mui/icons-material/Refresh'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import axios from 'axios'
import {
  ajouterPhotoPompe,
  creerPompe,
  listerPompes,
  listerStations,
  modifierPompe,
  remplacerPompe,
  supprimerPompe,
} from '../api/pompeApi'
import type {
  EtatPompe,
  Pompe,
  PompeRemplacementRequest,
  PompeRequest,
  Station,
} from '../types/pompe.types'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'

interface PompesPageProps {
  utilisateur: UtilisateurConnecte
}

const formulaireInitial: PompeRequest = {
  numeroPompe: '',
  nomPompe: '',
  typePompe: '',
  marque: '',
  modele: '',
  dateInstallation: '',
  etatPompe: 'FONCTIONNELLE',
  dureeMaximaleHeures: 0,
  debitNominal: 0,
  frequenceMaintenanceJours: 30,
  stationId: 0,
}

function extraireDate(
  valeur: unknown,
): [number, number, number] | null {
  if (Array.isArray(valeur) && valeur.length >= 3) {
    const [annee, mois, jour] = valeur.map(Number)

    if (
      Number.isFinite(annee) &&
      Number.isFinite(mois) &&
      Number.isFinite(jour)
    ) {
      return [annee, mois, jour]
    }
  }

  if (typeof valeur === 'string' && valeur.trim()) {
    const resultat = valeur
      .trim()
      .match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)

    if (resultat) {
      return [
        Number(resultat[1]),
        Number(resultat[2]),
        Number(resultat[3]),
      ]
    }
  }

  return null
}

function formaterDatePourChamp(valeur: unknown): string {
  const date = extraireDate(valeur)

  if (!date) {
    return ''
  }

  const [annee, mois, jour] = date

  return `${annee}-${String(mois).padStart(
    2,
    '0',
  )}-${String(jour).padStart(2, '0')}`
}

function afficherDate(valeur: unknown): string {
  const date = extraireDate(valeur)

  if (!date) {
    return 'Non renseignée'
  }

  const [annee, mois, jour] = date

  return `${annee}/${mois}/${jour}`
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
  REMPLACEE: {
    libelle: 'Remplacée',
    couleur: '#64748b',
    fond: '#e2e8f0',
  },
}

export default function PompesPage({
  utilisateur,
}: PompesPageProps) {
  const estLectureSeule =
    utilisateur.typeUtilisateur === 'AGENT_CONTROLE' ||
    utilisateur.typeUtilisateur === 'TECHNICIEN'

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
  const [photoSelectionnee, setPhotoSelectionnee] =
    useState<File | null>(null)
  const [apercuPhoto, setApercuPhoto] =
    useState<string | null>(null)

  const [dialogueRemplacementOuvert, setDialogueRemplacementOuvert] =
    useState(false)
  const [pompeARemplacer, setPompeARemplacer] =
    useState<Pompe | null>(null)
  const [motifRemplacement, setMotifRemplacement] =
    useState('')
  const [nouvellePompe, setNouvellePompe] =
    useState<PompeRequest>(formulaireInitial)
  const [photoNouvellePompe, setPhotoNouvellePompe] =
    useState<File | null>(null)
  const [remplacementEnCours, setRemplacementEnCours] =
    useState(false)

  const pompeSelectionnee = useMemo(
    () =>
      pompeModifieeId === null
        ? null
        : pompes.find(
            (pompe) => pompe.id === pompeModifieeId,
          ) ?? null,
    [pompeModifieeId, pompes],
  )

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

  const obtenirUrlPhoto = (photoUrl: string | null) => {
    if (!photoUrl) {
      return null
    }

    if (photoUrl.startsWith('http')) {
      return photoUrl
    }

    return `http://localhost:8080${photoUrl}`
  }

  const changerPhoto = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const fichier = event.target.files?.[0]

    if (!fichier) {
      return
    }

    const formatsAcceptes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!formatsAcceptes.includes(fichier.type)) {
      setErreur('Format accepté : JPG, PNG ou WEBP')
      return
    }

    if (fichier.size > 5 * 1024 * 1024) {
      setErreur('La photo ne doit pas dépasser 5 Mo')
      return
    }

    if (apercuPhoto?.startsWith('blob:')) {
      URL.revokeObjectURL(apercuPhoto)
    }

    setErreur('')
    setPhotoSelectionnee(fichier)
    setApercuPhoto(URL.createObjectURL(fichier))
  }

  const ouvrirAjout = () => {
    if (estLectureSeule) {
      return
    }

    setPompeModifieeId(null)
    setFormulaire({
      ...formulaireInitial,
      stationId: stations[0]?.id ?? 0,
    })
    setPhotoSelectionnee(null)
    setApercuPhoto(null)
    setErreur('')
    setMessage('')
    setDialogueOuvert(true)
  }

  const ouvrirModification = (pompe: Pompe) => {
    setPompeModifieeId(pompe.id)

    setFormulaire({
      numeroPompe: pompe.numeroPompe,
      nomPompe: pompe.nomPompe,
      typePompe: pompe.typePompe,
      marque: pompe.marque,
      modele: pompe.modele,
      dateInstallation: formaterDatePourChamp(
        pompe.dateInstallation,
      ),
      etatPompe: pompe.etatPompe,
      dureeMaximaleHeures: pompe.dureeMaximaleHeures,
      debitNominal: pompe.debitNominal,
      frequenceMaintenanceJours:
        pompe.frequenceMaintenanceJours,
      stationId: pompe.stationId,
    })

    setPhotoSelectionnee(null)
    setApercuPhoto(obtenirUrlPhoto(pompe.photoUrl))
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

    if (estLectureSeule) {
      return
    }

    setErreur('')
    setMessage('')

    if (formulaire.dureeMaximaleHeures <= 0) {
      setErreur(
        'La durée maximale doit être supérieure à zéro',
      )
      return
    }

    if (formulaire.debitNominal <= 0) {
      setErreur(
        'Le débit nominal doit être supérieur à zéro',
      )
      return
    }

    if (formulaire.frequenceMaintenanceJours <= 0) {
      setErreur(
        'La fréquence de maintenance doit être supérieure à zéro',
      )
      return
    }

    if (formulaire.stationId <= 0) {
      setErreur('Veuillez sélectionner une station')
      return
    }

    setEnregistrement(true)

    try {
      let pompeEnregistree: Pompe

      if (pompeModifieeId === null) {
        pompeEnregistree = await creerPompe(formulaire)
      } else {
        pompeEnregistree = await modifierPompe(
          pompeModifieeId,
          formulaire,
        )
      }

      if (photoSelectionnee) {
        await ajouterPhotoPompe(
          pompeEnregistree.id,
          photoSelectionnee,
        )
      }

      setMessage(
        pompeModifieeId === null
          ? 'Pompe ajoutée avec succès'
          : 'Pompe modifiée avec succès',
      )

      setDialogueOuvert(false)
      setPhotoSelectionnee(null)
      setApercuPhoto(null)

      await chargerDonnees()
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message ??
            "L'enregistrement de la pompe ou de sa photo a échoué",
        )
      } else {
        setErreur(
          "L'enregistrement de la pompe ou de sa photo a échoué",
        )
      }
    } finally {
      setEnregistrement(false)
    }
  }

  const ouvrirRemplacement = (pompe: Pompe) => {
    setPompeARemplacer(pompe)

    setNouvellePompe({
      ...formulaireInitial,
      stationId: pompe.stationId,
      etatPompe: 'FONCTIONNELLE',
      dateInstallation: formaterDatePourChamp(
        new Date().toISOString().slice(0, 10),
      ),
      dureeMaximaleHeures:
        pompe.dureeMaximaleHeures,
      debitNominal: pompe.debitNominal,
      frequenceMaintenanceJours:
        pompe.frequenceMaintenanceJours,
      typePompe: pompe.typePompe,
    })

    setMotifRemplacement('')
    setPhotoNouvellePompe(null)
    setErreur('')
    setMessage('')
    setDialogueRemplacementOuvert(true)
  }

  const fermerRemplacement = () => {
    if (!remplacementEnCours) {
      setDialogueRemplacementOuvert(false)
      setPompeARemplacer(null)
      setMotifRemplacement('')
      setPhotoNouvellePompe(null)
    }
  }

  const changerNouvellePompe = <
    K extends keyof PompeRequest,
  >(
    champ: K,
    valeur: PompeRequest[K],
  ) => {
    setNouvellePompe((ancienne) => ({
      ...ancienne,
      [champ]: valeur,
    }))
  }

  const confirmerRemplacement = async (
    event: FormEvent,
  ) => {
    event.preventDefault()

    if (!pompeARemplacer) {
      return
    }

    if (!motifRemplacement.trim()) {
      setErreur(
        'Le motif du remplacement est obligatoire',
      )
      return
    }

    if (
      !nouvellePompe.numeroPompe.trim()
      || !nouvellePompe.nomPompe.trim()
      || !nouvellePompe.marque.trim()
      || !nouvellePompe.modele.trim()
      || !nouvellePompe.typePompe.trim()
      || !nouvellePompe.dateInstallation
    ) {
      setErreur(
        'Veuillez remplir les informations obligatoires de la nouvelle pompe',
      )
      return
    }

    const donnees: PompeRemplacementRequest = {
      motifRemplacement:
        motifRemplacement.trim(),
      nouvellePompe,
    }

    setRemplacementEnCours(true)
    setErreur('')
    setMessage('')

    try {
      const pompeCreee = await remplacerPompe(
        pompeARemplacer.id,
        donnees,
      )

      if (photoNouvellePompe) {
        await ajouterPhotoPompe(
          pompeCreee.id,
          photoNouvellePompe,
        )
      }

      setDialogueRemplacementOuvert(false)
      setPompeARemplacer(null)
      setPhotoNouvellePompe(null)

      setMessage(
        `La pompe ${pompeARemplacer.numeroPompe} a été remplacée par ${pompeCreee.numeroPompe}`,
      )

      await chargerDonnees()
    } catch (cause) {
      if (axios.isAxiosError(cause)) {
        setErreur(
          cause.response?.data?.message
            ?? cause.response?.data?.erreur
            ?? 'Le remplacement de la pompe a échoué',
        )
      } else {
        setErreur(
          'Le remplacement de la pompe a échoué',
        )
      }
    } finally {
      setRemplacementEnCours(false)
    }
  }

  const demanderSuppression = async (
    pompe: Pompe,
  ) => {
    if (estLectureSeule) {
      return
    }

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
                ? 'Consultez les équipements des stations de pompage.'
                : 'Consultez et gérez les équipements des stations de pompage.'}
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

            {!estLectureSeule && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={ouvrirAjout}
                disabled={stations.length === 0}
              >
                Ajouter une pompe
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

      {!estLectureSeule &&
        stations.length === 0 &&
        !chargement && (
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
                  Photo
                </TableCell>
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
                      <Box
                        sx={{
                          width: 52,
                          height: 42,
                          borderRadius: 1.5,
                          bgcolor: 'action.hover',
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
                              fontSize: 24,
                              color: 'text.disabled',
                            }}
                          />
                        )}
                      </Box>
                    </TableCell>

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
                        {afficherDate(pompe.dateInstallation)}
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
                        {pompe.debitNominal} m³/h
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
                      {estLectureSeule ? (
                        <Tooltip title="Consulter">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() =>
                              ouvrirModification(pompe)
                            }
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <>
                         {(
  pompe.etatPompe === 'A_SURVEILLER'
  || pompe.etatPompe === 'HORS_SERVICE'
) && (
  <Tooltip title="Remplacer la pompe">
                              <IconButton
                                size="small"
                                color="warning"
                                onClick={() =>
                                  ouvrirRemplacement(pompe)
                                }
                              >
                                <SwapHorizIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}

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
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}

              {pompesFiltrees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8}>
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
          {estLectureSeule
            ? 'Détails de la pompe'
            : pompeModifieeId === null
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
              disabled={estLectureSeule}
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
              disabled={estLectureSeule}
            />

            <TextField
              required
              label="Type de pompe"
              value={formulaire.typePompe}
              onChange={(event) =>
                changerChamp(
                  'typePompe',
                  event.target.value,
                )
              }
              disabled={estLectureSeule}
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
              disabled={estLectureSeule}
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
              disabled={estLectureSeule}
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
              disabled={estLectureSeule}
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

            <TextField
              required
              type="number"
              label="Durée maximale (heures)"
              value={formulaire.dureeMaximaleHeures}
              onChange={(event) =>
                changerChamp(
                  'dureeMaximaleHeures',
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
                      heures
                    </InputAdornment>
                  ),
                },
              }}
              disabled={estLectureSeule}
            />

            <TextField
              label="Seuil préventif calculé à 90 %"
              value={
                formulaire.dureeMaximaleHeures > 0
                  ? (
                      formulaire.dureeMaximaleHeures * 0.9
                    ).toFixed(1)
                  : '0'
              }
              disabled
              slotProps={{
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
              label="Débit nominal"
              value={formulaire.debitNominal}
              onChange={(event) =>
                changerChamp(
                  'debitNominal',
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
              type="number"
              label="Fréquence maintenance (jours)"
              value={formulaire.frequenceMaintenanceJours}
              onChange={(event) =>
                changerChamp(
                  'frequenceMaintenanceJours',
                  Number(event.target.value),
                )
              }
              slotProps={{
                htmlInput: {
                  min: 1,
                  step: 1,
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      jours
                    </InputAdornment>
                  ),
                },
              }}
              disabled={estLectureSeule}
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
              disabled={estLectureSeule}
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

            {pompeSelectionnee && (
              <TextField
                label="Heures actuelles relevées"
                value={
                  pompeSelectionnee
                    .heuresFonctionnementActuelles
                }
                disabled
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        heures
                      </InputAdornment>
                    ),
                  },
                }}
              />
            )}

            <Box
              sx={{
                gridColumn: {
                  xs: 'auto',
                  sm: '1 / -1',
                },
              }}
            >
              <Typography
                sx={{
                  mb: 1,
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Photo de la pompe
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ alignItems: 'center' }}
              >
                <Box
                  sx={{
                    width: 150,
                    height: 110,
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'divider',
                    bgcolor: 'action.hover',
                    overflow: 'hidden',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {apercuPhoto ? (
                    <Box
                      component="img"
                      src={apercuPhoto}
                      alt="Aperçu de la pompe"
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <PrecisionManufacturingIcon
                      sx={{
                        fontSize: 45,
                        color: 'text.disabled',
                      }}
                    />
                  )}
                </Box>

                {!estLectureSeule && (
                  <Box>
                    <Button
                      component="label"
                      variant="outlined"
                      disabled={enregistrement}
                    >
                      {apercuPhoto
                        ? 'Changer la photo'
                        : 'Ajouter une photo'}

                      <input
                        hidden
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={changerPhoto}
                      />
                    </Button>

                    <Typography
                      color="text.secondary"
                      sx={{ mt: 0.7, fontSize: 10 }}
                    >
                      JPG, PNG ou WEBP — maximum 5 Mo
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={fermerDialogue}
            disabled={enregistrement}
            color="inherit"
          >
            Fermer
          </Button>

          {!estLectureSeule && (
            <Button
              type="submit"
              variant="contained"
              disabled={enregistrement}
              startIcon={
                enregistrement ?(
                  <CircularProgress
                    size={17}
                    color="inherit"
                  />
                ) : undefined
              }
            >
              {enregistrement
                ? 'Enregistrement...'
                : pompeModifieeId === null
                  ? 'Ajouter'
                  : 'Enregistrer'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={dialogueRemplacementOuvert}
        onClose={fermerRemplacement}
        fullWidth
        maxWidth="md"
      >
        <Box
          component="form"
          onSubmit={confirmerRemplacement}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>
            Remplacer la pompe{' '}
            {pompeARemplacer?.numeroPompe}
          </DialogTitle>

          <DialogContent dividers>
            <Alert severity="warning" sx={{ mb: 2 }}>
              L’ancienne pompe sera conservée dans
              l’historique avec l’état « Remplacée ».
              La nouvelle pompe commencera avec zéro heure.
            </Alert>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                },
                gap: 2,
              }}
            >
              <TextField
                required
                multiline
                minRows={2}
                label="Motif du remplacement"
                value={motifRemplacement}
                onChange={(event) =>
                  setMotifRemplacement(event.target.value)
                }
                sx={{ gridColumn: { sm: '1 / -1' } }}
              />

              <TextField
                required
                label="Nouveau numéro"
                value={nouvellePompe.numeroPompe}
                onChange={(event) =>
                  changerNouvellePompe(
                    'numeroPompe',
                    event.target.value,
                  )
                }
              />

              <TextField
                required
                label="Nom de la nouvelle pompe"
                value={nouvellePompe.nomPompe}
                onChange={(event) =>
                  changerNouvellePompe(
                    'nomPompe',
                    event.target.value,
                  )
                }
              />

              <TextField
                required
                label="Type"
                value={nouvellePompe.typePompe}
                onChange={(event) =>
                  changerNouvellePompe(
                    'typePompe',
                    event.target.value,
                  )
                }
              />

              <TextField
                required
                label="Marque"
                value={nouvellePompe.marque}
                onChange={(event) =>
                  changerNouvellePompe(
                    'marque',
                    event.target.value,
                  )
                }
              />

              <TextField
                required
                label="Modèle"
                value={nouvellePompe.modele}
                onChange={(event) =>
                  changerNouvellePompe(
                    'modele',
                    event.target.value,
                  )
                }
              />

              <TextField
                required
                type="date"
                label="Date d’installation"
                value={nouvellePompe.dateInstallation}
                onChange={(event) =>
                  changerNouvellePompe(
                    'dateInstallation',
                    event.target.value,
                  )
                }
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />

              <TextField
                required
                type="number"
                label="Durée maximale (heures)"
                value={nouvellePompe.dureeMaximaleHeures}
                onChange={(event) =>
                  changerNouvellePompe(
                    'dureeMaximaleHeures',
                    Number(event.target.value),
                  )
                }
                slotProps={{
                  htmlInput: { min: 0.1, step: 0.1 },
                }}
              />

              <TextField
                required
                type="number"
                label="Débit nominal"
                value={nouvellePompe.debitNominal}
                onChange={(event) =>
                  changerNouvellePompe(
                    'debitNominal',
                    Number(event.target.value),
                  )
                }
                slotProps={{
                  htmlInput: { min: 0.1, step: 0.1 },
                }}
              />

              <TextField
                required
                type="number"
                label="Fréquence de maintenance (jours)"
                value={
                  nouvellePompe.frequenceMaintenanceJours
                }
                onChange={(event) =>
                  changerNouvellePompe(
                    'frequenceMaintenanceJours',
                    Number(event.target.value),
                  )
                }
                slotProps={{
                  htmlInput: { min: 1, step: 1 },
                }}
              />

              <TextField
                label="Station"
                value={pompeARemplacer?.nomStation ?? ''}
                disabled
              />

              <Button
                component="label"
                variant="outlined"
                sx={{ gridColumn: { sm: '1 / -1' } }}
              >
                {photoNouvellePompe
                  ? photoNouvellePompe.name
                  : 'Sélectionner la photo de la nouvelle pompe'}

                <input
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setPhotoNouvellePompe(
                      event.target.files?.[0] ?? null,
                    )
                  }
                />
              </Button>
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={fermerRemplacement}
              disabled={remplacementEnCours}
            >
              Annuler
            </Button>

            <Button
              type="submit"
              color="warning"
              variant="contained"
              disabled={remplacementEnCours}
              startIcon={
                remplacementEnCours
                  ? <CircularProgress size={17} />
                  : <SwapHorizIcon />
              }
            >
              {remplacementEnCours
                ? 'Remplacement...'
                : 'Confirmer le remplacement'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  )
}