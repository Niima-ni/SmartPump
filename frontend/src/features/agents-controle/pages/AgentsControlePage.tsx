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
  listerAgentsControle,
  modifierUtilisateur,
} from '../../utilisateurs/api/utilisateurApi'
import type { Utilisateur } from '../../utilisateurs/types/utilisateur.types'

interface FormulaireAgentControle {
  nom: string
  prenom: string
  email: string
  motDePasse: string
}

const formulaireInitial: FormulaireAgentControle = {
  nom: '',
  prenom: '',
  email: '',
  motDePasse: '',
}

function obtenirInitiales(agentControle: Utilisateur): string {
  return `${agentControle.prenom.charAt(0)}${agentControle.nom.charAt(0)}`
    .toUpperCase()
}

export default function AgentsControlePage() {
  const [agentsControle, setAgentsControle] = useState<Utilisateur[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)

  const [dialogueOuvert, setDialogueOuvert] = useState(false)
  const [enregistrement, setEnregistrement] = useState(false)
  const [suppressionId, setSuppressionId] = useState<number | null>(null)
  const [agentEnModification, setAgentEnModification] = useState<Utilisateur | null>(null)

  const [formulaire, setFormulaire] =
    useState<FormulaireAgentControle>(formulaireInitial)

  const chargerAgentsControle = useCallback(async () => {
    try {
      setChargement(true)
      setErreur(null)

      const donnees = await listerAgentsControle()
      setAgentsControle(donnees)
    } catch (erreurChargement) {
      console.error(erreurChargement)

      setErreur(
        'Impossible de charger les agents de controle. Verifie que le backend est demarre.',
      )
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    void chargerAgentsControle()
  }, [chargerAgentsControle])

  const modifierChamp = (
    champ: keyof FormulaireAgentControle,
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
    setAgentEnModification(null)
    setFormulaire(formulaireInitial)
  }

  const ouvrirModification = (
    agentControle: Utilisateur,
  ) => {
    setErreur(null)
    setSucces(null)
    setAgentEnModification(agentControle)

    setFormulaire({
      nom: agentControle.nom,
      prenom: agentControle.prenom,
      email: agentControle.email,
      motDePasse: '',
    })

    setDialogueOuvert(true)
  }

  const enregistrerAgentControle = async () => {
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
      !agentEnModification
      && !formulaire.motDePasse
    ) {
      setErreur('Le mot de passe est obligatoire.')
      return
    }

    if (
      !agentEnModification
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

      if (agentEnModification) {
        await modifierUtilisateur(
          agentEnModification.id,
          {
            nom,
            prenom,
            email,
          },
        )

        setSucces(
          "L'agent de controle a ete modifie avec succes.",
        )
      } else {
        await creerUtilisateur({
          nom,
          prenom,
          email,
          motDePasse: formulaire.motDePasse,
          typeUtilisateur: 'AGENT_CONTROLE',
        })

        setSucces(
          "L'agent de controle a ete ajoute avec succes.",
        )
      }

      setDialogueOuvert(false)
      setAgentEnModification(null)
      setFormulaire(formulaireInitial)

      await chargerAgentsControle()
    } catch (cause) {
      console.error(cause)

      setErreur(
        agentEnModification
          ? "Impossible de modifier l'agent de controle. "
              + "Verifie que l'adresse e-mail n'est pas deja utilisee."
          : "Impossible d'ajouter l'agent de controle. "
              + "Verifie que l'adresse e-mail n'est pas deja utilisee.",
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const supprimerAgentControle = async (agentControle: Utilisateur) => {
    const confirmation = window.confirm(
      `Voulez-vous supprimer ${agentControle.prenom} ${agentControle.nom} de la liste des agents de controle ?`,
    )

    if (!confirmation) {
      return
    }

    try {
      setSuppressionId(agentControle.id)
      setErreur(null)
      setSucces(null)

      await desactiverTechnicien(agentControle.id)

      setAgentsControle((listeActuelle) =>
        listeActuelle.filter((element) => element.id !== agentControle.id),
      )

      setSucces(
        `${agentControle.prenom} ${agentControle.nom} a ete desactive.`,
      )
    } catch (erreurSuppression) {
      console.error(erreurSuppression)

      setErreur(
        'Impossible de supprimer cet agent de controle. Verifie le backend.',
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
            Gestion des agents de controle
          </Typography>

          <Typography color="text.secondary" sx={{ fontSize: 13 }}>
            Ajout et gestion des agents de controle actifs
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void chargerAgentsControle()}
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
              setAgentEnModification(null)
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
      ) : agentsControle.length === 0 ? (
        <Card>
          <CardContent>
            <Typography sx={{ fontWeight: 600 }}>
              Aucun agent de controle actif
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Clique sur Ajouter pour creer un agent de controle.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {agentsControle.map((agentControle) => (
            <Card key={agentControle.id}>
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
                      {obtenirInitiales(agentControle)}
                    </Avatar>

                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>
                        {agentControle.prenom} {agentControle.nom}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        sx={{ fontSize: 13 }}
                      >
                        {agentControle.email}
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
                      label="Agent de controle"
                      color="primary"
                      variant="outlined"
                    />

                    <Chip
                      size="small"
                      label="Actif"
                      color="success"
                    />

                    <Tooltip title="Modifier l'agent de controle">
                      <IconButton
                        color="primary"
                        disabled={
                          suppressionId === agentControle.id
                        }
                        onClick={() =>
                          ouvrirModification(agentControle)
                        }
                      >
                        <EditOutlinedIcon />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Supprimer l'agent de controle">
                      <span>
                        <IconButton
                          color="error"
                          disabled={suppressionId === agentControle.id}
                          onClick={() =>
                            void supprimerAgentControle(agentControle)
                          }
                        >
                          {suppressionId === agentControle.id ? (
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
          {agentEnModification
            ? "Modifier l'agent de controle"
            : "Ajouter un agent de controle"}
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

            {!agentEnModification && (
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
              ) : agentEnModification ? (
                <EditOutlinedIcon />
              ) : (
                <PersonAddIcon />
              )
            }
            onClick={() => void enregistrerAgentControle()}
            disabled={enregistrement}
          >
            {enregistrement
              ? 'Enregistrement...'
              : agentEnModification
                ? 'Enregistrer'
                : 'Ajouter'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}