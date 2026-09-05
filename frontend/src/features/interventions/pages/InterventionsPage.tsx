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
import DeleteIcon from '@mui/icons-material/Delete'
import RefreshIcon from '@mui/icons-material/Refresh'
import BuildIcon from '@mui/icons-material/Build'
import DownloadIcon from '@mui/icons-material/Download'
import {
  creerIntervention,
  modifierStatutIntervention,
  obtenirInterventions,
  supprimerIntervention,
  telechargerRapportPdf,
} from '../api/interventionApi'
import { listerPompesActives } from '../../pompes/api/pompeApi'
import { listerTechniciens } from '../../utilisateurs/api/utilisateurApi'
import type {
  Intervention,
  InterventionCreationRequest,
  StatutIntervention,
} from '../types/intervention.types'
import type { Pompe } from '../../pompes/types/pompe.types'
import type { Utilisateur } from '../../utilisateurs/types/utilisateur.types'
import type { UtilisateurConnecte } from '../../auth/types/auth.types'

interface InterventionsPageProps {
  utilisateur: UtilisateurConnecte
}

interface InformationsStatut {
  libelle: string
  couleur: string
  fond: string
}

const informationsStatut: Record<
  StatutIntervention,
  InformationsStatut
> = {
  PLANIFIEE: {
    libelle: 'Planifiée',
    couleur: '#2563eb',
    fond: '#dbeafe',
  },
  EN_COURS: {
    libelle: 'En cours',
    couleur: '#ea580c',
    fond: '#ffedd5',
  },
  TERMINEE: {
    libelle: 'Terminée',
    couleur: '#16a34a',
    fond: '#dcfce7',
  },
  ANNULEE: {
    libelle: 'Annulée',
    couleur: '#dc2626',
    fond: '#fee2e2',
  },
}

const formulaireInitial = {
  titre: '',
  description: '',
  datePrevue: '',
  pompeId: 0,
  technicienId: 0,
}

const rapportInitial = {
  diagnostic: '',
  travauxRealises: '',
  outilsUtilises: '',
  piecesRemplacees: '',
  mesuresAvant: '',
  mesuresApres: '',
  anomaliesObservees: '',
  recommandations: '',
  compteRendu: '',
  etatFinalPompe: '',
}

export function InterventionsPage({
  utilisateur,
}: InterventionsPageProps) {
  const [interventions, setInterventions] =
    useState<Intervention[]>([])
  const [pompes, setPompes] = useState<Pompe[]>([])
  const [techniciens, setTechniciens] =
    useState<Utilisateur[]>([])
  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] =
    useState(false)
  const [dialogueOuvert, setDialogueOuvert] =
    useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [formulaire, setFormulaire] =
    useState(formulaireInitial)

  const [dialogueCompteRenduOuvert, setDialogueCompteRenduOuvert] =
    useState(false)

  const [interventionATerminer, setInterventionATerminer] =
    useState<Intervention | null>(null)

  const [rapport, setRapport] = useState(rapportInitial)

  const [terminaisonEnCours, setTerminaisonEnCours] =
    useState(false)

  const [telechargementId, setTelechargementId] =
    useState<number | null>(null)

  const estResponsable =
    utilisateur.typeUtilisateur ===
    'RESPONSABLE_MAINTENANCE'

  const estTechnicien =
    utilisateur.typeUtilisateur === 'TECHNICIEN'

  const chargerDonnees = async () => {
    setChargement(true)
    setErreur('')

    try {
      const [
        interventionsRecues,
        pompesRecues,
        techniciensRecus,
      ] = await Promise.all([
        obtenirInterventions(),
        listerPompesActives(),
        listerTechniciens(),
      ])

      const interventionsVisibles = estTechnicien
        ? interventionsRecues.filter(
            (intervention) =>
              intervention.technicienId === utilisateur.id,
          )
        : interventionsRecues

      setInterventions(interventionsVisibles)
      setPompes(pompesRecues)
      setTechniciens(techniciensRecus)
    } catch {
      setErreur(
        'Impossible de charger les interventions',
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    void chargerDonnees()
  }, [])

  const interventionsFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase()

    if (!terme) {
      return interventions
    }

    return interventions.filter((intervention) =>
      [
        intervention.titre,
        intervention.description,
        intervention.nomPompe,
        intervention.nomTechnicien,
        intervention.nomCreateur,
        intervention.statut,
      ].some((valeur) =>
        valeur?.toLowerCase().includes(terme),
      ),
    )
  }, [interventions, recherche])

  const ouvrirAjout = () => {
    setFormulaire({
      ...formulaireInitial,
      pompeId: pompes[0]?.id ?? 0,
      technicienId: techniciens[0]?.id ?? 0,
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

  const changerChamp = (
    champ: keyof typeof formulaire,
    valeur: string | number,
  ) => {
    setFormulaire((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }))
  }

  const changerChampRapport = (
    champ: keyof typeof rapport,
    valeur: string,
  ) => {
    setRapport((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }))
  }

  const soumettre = async (event: FormEvent) => {
    event.preventDefault()
    setErreur('')
    setMessage('')

    if (!estResponsable) {
      setErreur(
        'Seul un responsable de maintenance peut affecter une intervention',
      )
      return
    }

    if (formulaire.pompeId <= 0) {
      setErreur('Veuillez sélectionner une pompe')
      return
    }

    if (formulaire.technicienId <= 0) {
      setErreur('Veuillez sélectionner un technicien')
      return
    }

    const donnees: InterventionCreationRequest = {
      titre: formulaire.titre.trim(),
      description: formulaire.description.trim(),
      datePrevue: formulaire.datePrevue,
      pompeId: formulaire.pompeId,
      technicienId: formulaire.technicienId,
      createurId: utilisateur.id,
    }

    setEnregistrement(true)

    try {
      await creerIntervention(donnees)
      setDialogueOuvert(false)
      setMessage('Intervention affectée avec succès')
      await chargerDonnees()
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : "L'affectation de l'intervention a échoué",
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const demanderSuppression = async (
    intervention: Intervention,
  ) => {
    const confirmation = window.confirm(
      `Voulez-vous supprimer l'intervention « ${intervention.titre} » ?`,
    )

    if (!confirmation) {
      return
    }

    setErreur('')
    setMessage('')

    try {
      await supprimerIntervention(intervention.id)
      setMessage('Intervention supprimée avec succès')
      await chargerDonnees()
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : "La suppression de l'intervention a échoué",
      )
    }
  }

  const telechargerRapport = async (
    intervention: Intervention,
  ) => {
    setErreur('')
    setMessage('')
    setTelechargementId(intervention.id)

    try {
      await telechargerRapportPdf(intervention.id)
      setMessage('Rapport PDF téléchargé avec succès')
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : 'Impossible de télécharger le rapport PDF',
      )
    } finally {
      setTelechargementId(null)
    }
  }

  const commencerIntervention = async (
    intervention: Intervention,
  ) => {
    const confirmation = window.confirm(
      `Voulez-vous commencer l'intervention « ${intervention.titre} » ?`,
    )

    if (!confirmation) {
      return
    }

    setErreur('')
    setMessage('')

    try {
      await modifierStatutIntervention(
        intervention.id,
        {
          statut: 'EN_COURS',
        },
      )

      setMessage('Intervention commencée avec succès')
      await chargerDonnees()
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : "Impossible de commencer l'intervention",
      )
    }
  }

  const ouvrirDialogueCompteRendu = (
    intervention: Intervention,
  ) => {
    setInterventionATerminer(intervention)
    setRapport(rapportInitial)
    setErreur('')
    setMessage('')
    setDialogueCompteRenduOuvert(true)
  }

  const fermerDialogueCompteRendu = () => {
    if (!terminaisonEnCours) {
      setDialogueCompteRenduOuvert(false)
      setInterventionATerminer(null)
      setRapport(rapportInitial)
    }
  }

  const terminerIntervention = async (
    event: FormEvent,
  ) => {
    event.preventDefault()

    if (!interventionATerminer) {
      return
    }

    if (
      !rapport.diagnostic.trim()
      || !rapport.travauxRealises.trim()
      || !rapport.compteRendu.trim()
      || !rapport.etatFinalPompe
    ) {
      setErreur(
        'Veuillez remplir les champs obligatoires',
      )
      return
    }

    setErreur('')
    setMessage('')
    setTerminaisonEnCours(true)

    try {
      await modifierStatutIntervention(
        interventionATerminer.id,
        {
          statut: 'TERMINEE',
          diagnostic: rapport.diagnostic.trim(),
          travauxRealises:
            rapport.travauxRealises.trim(),
          outilsUtilises:
            rapport.outilsUtilises.trim(),
          piecesRemplacees:
            rapport.piecesRemplacees.trim(),
          mesuresAvant: rapport.mesuresAvant.trim(),
          mesuresApres: rapport.mesuresApres.trim(),
          anomaliesObservees:
            rapport.anomaliesObservees.trim(),
          recommandations:
            rapport.recommandations.trim(),
          compteRendu: rapport.compteRendu.trim(),
          etatFinalPompe: rapport.etatFinalPompe,
        },
      )

      setDialogueCompteRenduOuvert(false)
      setInterventionATerminer(null)
      setRapport(rapportInitial)
      setMessage(
        'Intervention terminée et rapport enregistré avec succès',
      )

      await chargerDonnees()
    } catch (cause) {
      setErreur(
        cause instanceof Error
          ? cause.message
          : "Impossible de terminer l'intervention",
      )
    } finally {
      setTerminaisonEnCours(false)
    }
  }

  const formaterDate = (date: unknown): string => {
    if (date === null || date === undefined || date === '') {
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
      const valeur =
        typeof date === 'string'
          ? date.trim().replace(' ', 'T')
          : date

      dateConvertie = new Date(
        valeur as string | number,
      )
    }

    if (Number.isNaN(dateConvertie.getTime())) {
      return 'Date non renseignée'
    }

    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(dateConvertie)
  }

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{
          mb: 2,
          alignItems: { md: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center' }}
          >
            <BuildIcon color="primary" />

            <Typography
              sx={{ fontSize: 22, fontWeight: 800 }}
            >
              Gestion des interventions
            </Typography>
          </Stack>

          <Typography
            color="text.secondary"
            sx={{ mt: 0.4, fontSize: 12 }}
          >
            Planification et affectation des maintenances
            préventives
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Actualiser">
            <IconButton
              onClick={() => void chargerDonnees()}
              disabled={chargement}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          {estResponsable && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={ouvrirAjout}
              disabled={
                pompes.length === 0
                || techniciens.length === 0
              }
            >
              Affecter une intervention
            </Button>
          )}
        </Stack>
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

      {message && (
        <Alert
          severity="success"
          onClose={() => setMessage('')}
          sx={{ mb: 2 }}
        >
          {message}
        </Alert>
      )}

      {!estResponsable && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Seul un responsable de maintenance peut
          affecter une intervention à un technicien.
        </Alert>
      )}

      <TextField
        fullWidth
        size="small"
        value={recherche}
        onChange={(event) =>
          setRecherche(event.target.value)
        }
        placeholder="Rechercher une intervention..."
        sx={{ mb: 2 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
        }}
      />

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ borderRadius: 2.5 }}
      >
        {chargement ? (
          <Box
            sx={{
              py: 8,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Intervention</TableCell>
                <TableCell>Pompe</TableCell>
                <TableCell>Technicien</TableCell>
                <TableCell>Date prévue</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Responsable</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {interventionsFiltrees.map(
                (intervention) => {
                  const statut =
                    informationsStatut[
                      intervention.statut
                    ]

                  return (
                    <TableRow
                      key={intervention.id}
                      hover
                    >
                      <TableCell>
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 700,
                          }}
                        >
                          {intervention.titre}
                        </Typography>

                        <Typography
                          color="text.secondary"
                          sx={{
                            mt: 0.3,
                            maxWidth: 260,
                            fontSize: 11,
                          }}
                        >
                          {intervention.description}
                        </Typography>

                        {intervention.compteRendu && (
                          <Box
                            sx={{
                              mt: 1,
                              p: 1,
                              maxWidth: 280,
                              borderRadius: 1.5,
                              bgcolor: 'success.50',
                              border: '1px solid',
                              borderColor: 'success.light',
                            }}
                          >
                            <Typography
                              sx={{
                                color: 'success.dark',
                                fontSize: 11,
                                fontWeight: 800,
                              }}
                            >
                              Compte rendu
                            </Typography>

                            <Typography
                              color="text.secondary"
                              sx={{
                                mt: 0.3,
                                fontSize: 11,
                                whiteSpace: 'pre-wrap',
                              }}
                            >
                              {intervention.compteRendu}
                            </Typography>
                          </Box>
                        )}
                      </TableCell>

                      <TableCell>
                        {intervention.nomPompe}
                      </TableCell>

                      <TableCell>
                        {intervention.nomTechnicien}
                      </TableCell>

                      <TableCell>
                        {formaterDate(
                          intervention.datePrevue,
                        )}
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={statut.libelle}
                          sx={{
                            color: statut.couleur,
                            bgcolor: statut.fond,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        {intervention.nomCreateur}
                      </TableCell>

                      <TableCell align="right">
                        {intervention.statut === 'TERMINEE' && (
                          <Tooltip title="Télécharger le rapport PDF">
                            <span>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={
                                  telechargementId === intervention.id
                                    ? <CircularProgress size={15} />
                                    : <DownloadIcon />
                                }
                                disabled={
                                  telechargementId === intervention.id
                                }
                                onClick={() =>
                                  void telechargerRapport(intervention)
                                }
                                sx={{ mr: 1 }}
                              >
                                {telechargementId === intervention.id
                                  ? 'Téléchargement...'
                                  : 'Rapport PDF'}
                              </Button>
                            </span>
                          </Tooltip>
                        )}

                        {estTechnicien
                          && intervention.technicienId === utilisateur.id
                          && intervention.statut === 'PLANIFIEE' && (
                            <Button
                              size="small"
                              variant="contained"
                              onClick={() =>
                                void commencerIntervention(
                                  intervention,
                                )
                              }
                            >
                              Commencer
                            </Button>
                          )}

                        {estTechnicien
                          && intervention.technicienId === utilisateur.id
                          && intervention.statut === 'EN_COURS' && (
                            <Button
                              size="small"
                              color="success"
                              variant="contained"
                              onClick={() =>
                                ouvrirDialogueCompteRendu(intervention)
                              }
                            >
                              Terminer
                            </Button>
                          )}

                        {estResponsable && (
                          (intervention.statut === 'PLANIFIEE'
                            || intervention.statut === 'ANNULEE') && (
                            <Tooltip title="Supprimer">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() =>
                                  void demanderSuppression(
                                    intervention,
                                  )
                                }
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )
                        )}
                      </TableCell>
                    </TableRow>
                  )
                },
              )}

              {interventionsFiltrees.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    align="center"
                    sx={{ py: 7 }}
                  >
                    Aucune intervention trouvée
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
        maxWidth="sm"
      >
        <Box component="form" onSubmit={soumettre}>
          <DialogTitle>
            Affecter une intervention
          </DialogTitle>

          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                required
                fullWidth
                label="Titre"
                value={formulaire.titre}
                onChange={(event) =>
                  changerChamp(
                    'titre',
                    event.target.value,
                  )
                }
              />

              <TextField
                required
                fullWidth
                multiline
                minRows={3}
                label="Description"
                value={formulaire.description}
                onChange={(event) =>
                  changerChamp(
                    'description',
                    event.target.value,
                  )
                }
              />

              <TextField
                required
                fullWidth
                type="datetime-local"
                label="Date prévue"
                value={formulaire.datePrevue}
                onChange={(event) =>
                  changerChamp(
                    'datePrevue',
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
                fullWidth
                label="Pompe"
                value={formulaire.pompeId}
                onChange={(event) =>
                  changerChamp(
                    'pompeId',
                    Number(event.target.value),
                  )
                }
              >
                {pompes.map((pompe) => (
                  <MenuItem
                    key={pompe.id}
                    value={pompe.id}
                  >
                    {pompe.numeroPompe} — {pompe.nomPompe}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                required
                select
                fullWidth
                label="Technicien"
                value={formulaire.technicienId}
                onChange={(event) =>
                  changerChamp(
                    'technicienId',
                    Number(event.target.value),
                  )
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

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={fermerDialogue}
              disabled={enregistrement}
            >
              Annuler
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={enregistrement}
              startIcon={
                enregistrement
                  ? <CircularProgress size={17} />
                  : <AddIcon />
              }
            >
              Affecter
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={dialogueCompteRenduOuvert}
        onClose={fermerDialogueCompteRendu}
        fullWidth
        maxWidth="md"
      >
        <Box
          component="form"
          onSubmit={terminerIntervention}
        >
          <DialogTitle>
            Rapport de fin d'intervention
          </DialogTitle>

          <DialogContent dividers>
            <Typography
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              {interventionATerminer?.titre}
            </Typography>

            <Alert severity="info" sx={{ mb: 2 }}>
              Remplissez les informations techniques qui
              apparaîtront dans le rapport PDF.
            </Alert>

            <Stack spacing={2}>
              <TextField
                required
                autoFocus
                fullWidth
                multiline
                minRows={3}
                label="Diagnostic constaté"
                value={rapport.diagnostic}
                onChange={(event) =>
                  changerChampRapport(
                    'diagnostic',
                    event.target.value,
                  )
                }
                disabled={terminaisonEnCours}
              />

              <TextField
                required
                fullWidth
                multiline
                minRows={3}
                label="Travaux réalisés"
                value={rapport.travauxRealises}
                onChange={(event) =>
                  changerChampRapport(
                    'travauxRealises',
                    event.target.value,
                  )
                }
                disabled={terminaisonEnCours}
              />

              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
              >
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Outils utilisés"
                  value={rapport.outilsUtilises}
                  onChange={(event) =>
                    changerChampRapport(
                      'outilsUtilises',
                      event.target.value,
                    )
                  }
                  disabled={terminaisonEnCours}
                />

                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Pièces remplacées"
                  value={rapport.piecesRemplacees}
                  onChange={(event) =>
                    changerChampRapport(
                      'piecesRemplacees',
                      event.target.value,
                    )
                  }
                  disabled={terminaisonEnCours}
                />
              </Stack>

              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
              >
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Mesures avant l'intervention"
                  placeholder="Pression, débit, température..."
                  value={rapport.mesuresAvant}
                  onChange={(event) =>
                    changerChampRapport(
                      'mesuresAvant',
                      event.target.value,
                    )
                  }
                  disabled={terminaisonEnCours}
                />

                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Mesures après l'intervention"
                  placeholder="Pression, débit, température..."
                  value={rapport.mesuresApres}
                  onChange={(event) =>
                    changerChampRapport(
                      'mesuresApres',
                      event.target.value,
                    )
                  }
                  disabled={terminaisonEnCours}
                />
              </Stack>

              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Anomalies observées"
                value={rapport.anomaliesObservees}
                onChange={(event) =>
                  changerChampRapport(
                    'anomaliesObservees',
                    event.target.value,
                  )
                }
                disabled={terminaisonEnCours}
              />

              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Recommandations"
                value={rapport.recommandations}
                onChange={(event) =>
                  changerChampRapport(
                    'recommandations',
                    event.target.value,
                  )
                }
                disabled={terminaisonEnCours}
              />

              <TextField
                required
                fullWidth
                multiline
                minRows={3}
                label="Compte rendu général"
                value={rapport.compteRendu}
                onChange={(event) =>
                  changerChampRapport(
                    'compteRendu',
                    event.target.value,
                  )
                }
                disabled={terminaisonEnCours}
              />

              <TextField
                required
                select
                fullWidth
                label="État final de la pompe"
                value={rapport.etatFinalPompe}
                onChange={(event) =>
                  changerChampRapport(
                    'etatFinalPompe',
                    event.target.value,
                  )
                }
                disabled={terminaisonEnCours}
              >
                <MenuItem value="FONCTIONNELLE">
                  Fonctionnelle
                </MenuItem>

                <MenuItem value="A_SURVEILLER">
                  À surveiller
                </MenuItem>

                <MenuItem value="EN_MAINTENANCE">
                  En maintenance
                </MenuItem>

                <MenuItem value="HORS_SERVICE">
                  Hors service
                </MenuItem>
              </TextField>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={fermerDialogueCompteRendu}
              disabled={terminaisonEnCours}
            >
              Annuler
            </Button>

            <Button
              type="submit"
              color="success"
              variant="contained"
              disabled={
                terminaisonEnCours
                || !rapport.diagnostic.trim()
                || !rapport.travauxRealises.trim()
                || !rapport.compteRendu.trim()
                || !rapport.etatFinalPompe
              }
              startIcon={
                terminaisonEnCours
                  ? (
                      <CircularProgress
                        size={17}
                        color="inherit"
                      />
                    )
                  : undefined
              }
            >
              {terminaisonEnCours
                ? 'Enregistrement...'
                : 'Terminer et enregistrer'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  )
}

export default InterventionsPage