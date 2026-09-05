import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import EngineeringIcon from '@mui/icons-material/Engineering'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import RefreshIcon from '@mui/icons-material/Refresh'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import {
  creerUtilisateur,
  desactiverTechnicien,
  listerTechniciens,
  modifierUtilisateur,
} from '../../utilisateurs/api/utilisateurApi'
import type { Utilisateur } from '../../utilisateurs/types/utilisateur.types'

interface FormulaireTechnicien {
  nom: string
  prenom: string
  email: string
  motDePasse: string
}

const formulaireInitial: FormulaireTechnicien = {
  nom: '',
  prenom: '',
  email: '',
  motDePasse: '',
}

function obtenirInitiales(technicien: Utilisateur): string {
  return `${technicien.prenom.charAt(0)}${technicien.nom.charAt(0)}`
    .toUpperCase()
}

export default function TechniciensPage() {
  const [techniciens, setTechniciens] = useState<Utilisateur[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)

  const [dialogueOuvert, setDialogueOuvert] = useState(false)
  const [enregistrement, setEnregistrement] = useState(false)
  const [suppressionId, setSuppressionId] = useState<number | null>(null)
  const [technicienEnModification, setTechnicienEnModification] = useState<Utilisateur | null>(null)

  const [formulaire, setFormulaire] =
    useState<FormulaireTechnicien>(formulaireInitial)

  const chargerTechniciens = useCallback(async () => {
    try {
      setChargement(true)
      setErreur(null)

      const donnees = await listerTechniciens()
      setTechniciens(donnees)
    } catch (erreurChargement) {
      console.error(erreurChargement)

      setErreur(
        'Impossible de charger les techniciens. Verifie que le backend est demarre.',
      )
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    void chargerTechniciens()
  }, [chargerTechniciens])

  const modifierChamp = (
    champ: keyof FormulaireTechnicien,
    valeur: string,
  ) => {
    setFormulaire((ancienFormulaire) => ({
      ...ancienFormulaire,
      [champ]: valeur,
    }))
  }

  const fermerDialogue = () => {
    if (enregistrement) {
      return
    }

    setDialogueOuvert(false)
    setTechnicienEnModification(null)
    setFormulaire(formulaireInitial)
  }

  const ouvrirModification = (
    technicien: Utilisateur,
  ) => {
    setErreur(null)
    setSucces(null)
    setTechnicienEnModification(technicien)

    setFormulaire({
      nom: technicien.nom,
      prenom: technicien.prenom,
      email: technicien.email,
      motDePasse: '',
    })

    setDialogueOuvert(true)
  }

  const enregistrerTechnicien = async () => {
    const nom = formulaire.nom.trim()
    const prenom = formulaire.prenom.trim()
    const email = formulaire.email.trim().toLowerCase()

    if (!nom || !prenom || !email) {
      setErreur(
        'Le nom, le prenom et l’adresse e-mail sont obligatoires.',
      )
      return
    }

    if (
      !technicienEnModification
      && !formulaire.motDePasse
    ) {
      setErreur('Le mot de passe est obligatoire.')
      return
    }

    if (
      !technicienEnModification
      && formulaire.motDePasse.length < 8
    ) {
      setErreur(
        'Le mot de passe doit contenir au moins 8 caracteres.',
      )
      return
    }

    try {
      setEnregistrement(true)
      setErreur(null)
      setSucces(null)

      if (technicienEnModification) {
        await modifierUtilisateur(
          technicienEnModification.id,
          {
            nom,
            prenom,
            email,
          },
        )

        setSucces(
          'Le technicien a ete modifie avec succes.',
        )
      } else {
        await creerUtilisateur({
          nom,
          prenom,
          email,
          motDePasse: formulaire.motDePasse,
          typeUtilisateur: 'TECHNICIEN',
        })

        setSucces(
          'Le technicien a ete ajoute avec succes.',
        )
      }

      setDialogueOuvert(false)
      setTechnicienEnModification(null)
      setFormulaire(formulaireInitial)

      await chargerTechniciens()
    } catch (cause) {
      console.error(cause)

      setErreur(
        technicienEnModification
          ? 'Impossible de modifier le technicien. '
              + "Verifie que l'adresse e-mail n'est pas deja utilisee."
          : "Impossible d'ajouter le technicien. "
              + "Verifie que l'adresse e-mail n'est pas deja utilisee.",
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const supprimerTechnicien = async (technicien: Utilisateur) => {
    const confirmation = window.confirm(
      `Voulez-vous supprimer ${technicien.prenom} ${technicien.nom} de la liste des techniciens ?`,
    )

    if (!confirmation) {
      return
    }

    try {
      setSuppressionId(technicien.id)
      setErreur(null)
      setSucces(null)

      await desactiverTechnicien(technicien.id)

      setTechniciens((listeActuelle) =>
        listeActuelle.filter((element) => element.id !== technicien.id),
      )

      setSucces(
        `${technicien.prenom} ${technicien.nom} a ete desactive.`,
      )
    } catch (erreurSuppression) {
      console.error(erreurSuppression)

      setErreur(
        'Impossible de supprimer ce technicien. Verifie le backend.',
      )
    } finally {
      setSuppressionId(null)
    }
  }

  return (
    <Box sx={{ p: 2.5 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 2.5,
          justifyContent: 'space-between',
          alignItems: {
            xs: 'stretch',
            sm: 'center',
          },
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Gestion des techniciens
          </Typography>

          <Typography color="text.secondary" sx={{ fontSize: 13 }}>
            Ajout et gestion des techniciens actifs
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void chargerTechniciens()}
            disabled={chargement}
          >
            Actualiser
          </Button>

          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => {
              setErreur(null)
              setSucces(null)
              setTechnicienEnModification(null)
              setFormulaire(formulaireInitial)
              setDialogueOuvert(true)
            }}
          >
            Ajouter
          </Button>
        </Stack>
      </Stack>

      {erreur && (
        <Alert
          severity="error"
          onClose={() => setErreur(null)}
          sx={{ mb: 2 }}
        >
          {erreur}
        </Alert>
      )}

      {succes && (
        <Alert
          severity="success"
          onClose={() => setSucces(null)}
          sx={{ mb: 2 }}
        >
          {succes}
        </Alert>
      )}

      {chargement ? (
        <Stack sx={{ py: 8, alignItems: 'center' }}>
          <CircularProgress size={35} />
        </Stack>
      ) : techniciens.length === 0 ? (
        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 600 }}>
              Aucun technicien actif
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Clique sur Ajouter pour creer un technicien.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {techniciens.map((technicien) => (
            <Card key={technicien.id}>
              <CardContent>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  sx={{
                    justifyContent: 'space-between',
                    alignItems: {
                      xs: 'flex-start',
                      sm: 'center',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'center' }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: 'primary.main',
                        width: 44,
                        height: 44,
                        fontSize: 15,
                        fontWeight: 700,
                      }}
                    >
                      {obtenirInitiales(technicien)}
                    </Avatar>

                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>
                        {technicien.prenom} {technicien.nom}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        sx={{ fontSize: 13 }}
                      >
                        {technicien.email}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center' }}
                  >
                    <Chip
                      size="small"
                      icon={<EngineeringIcon />}
                      label="Technicien"
                      color="primary"
                      variant="outlined"
                    />

                    <Chip
                      size="small"
                      label="Actif"
                      color="success"
                    />

                    <Tooltip title="Modifier le technicien">
                      <IconButton
                        color="primary"
                        disabled={
                          suppressionId === technicien.id
                        }
                        onClick={() =>
                          ouvrirModification(technicien)
                        }
                      >
                        <EditOutlinedIcon />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Supprimer le technicien">
                      <span>
                        <IconButton
                          color="error"
                          disabled={suppressionId === technicien.id}
                          onClick={() =>
                            void supprimerTechnicien(technicien)
                          }
                        >
                          {suppressionId === technicien.id ? (
                            <CircularProgress size={20} />
                          ) : (
                            <DeleteOutlinedIcon />
                          )}
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog
        open={dialogueOuvert}
        onClose={fermerDialogue}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {technicienEnModification
            ? 'Modifier le technicien'
            : 'Ajouter un technicien'}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Nom"
              value={formulaire.nom}
              onChange={(evenement) =>
                modifierChamp('nom', evenement.target.value)
              }
              required
              fullWidth
            />

            <TextField
              label="Prenom"
              value={formulaire.prenom}
              onChange={(evenement) =>
                modifierChamp('prenom', evenement.target.value)
              }
              required
              fullWidth
            />

            <TextField
              label="Adresse e-mail"
              type="email"
              value={formulaire.email}
              onChange={(evenement) =>
                modifierChamp('email', evenement.target.value)
              }
              required
              fullWidth
            />

            {!technicienEnModification && (
              <TextField
                label="Mot de passe"
                type="password"
                value={formulaire.motDePasse}
                onChange={(evenement) =>
                  modifierChamp(
                    'motDePasse',
                    evenement.target.value,
                  )
                }
                helperText="Entre 8 et 72 caracteres"
                slotProps={{
                  htmlInput: {
                    minLength: 8,
                    maxLength: 72,
                  },
                }}
                required
                fullWidth
              />
            )}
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
            variant="contained"
            startIcon={
              enregistrement ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                />
              ) : technicienEnModification ? (
                <EditOutlinedIcon />
              ) : (
                <PersonAddIcon />
              )
            }
            onClick={() => void enregistrerTechnicien()}
            disabled={enregistrement}
          >
            {enregistrement
              ? 'Enregistrement...'
              : technicienEnModification
                ? 'Enregistrer'
                : 'Ajouter'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}