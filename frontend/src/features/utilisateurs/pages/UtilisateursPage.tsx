import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import RefreshIcon from '@mui/icons-material/Refresh'
import {
  creerUtilisateur,
  listerUtilisateurs,
  modifierUtilisateur,
  supprimerUtilisateur,
} from '../api/utilisateurApi'
import type {
  TypeUtilisateur,
  Utilisateur,
} from '../types/utilisateur.types'

const EMAIL_RESPONSABLE_PROTEGE =
  'responsable@smartpump.local'

const libellesRoles: Record<TypeUtilisateur, string> = {
  ADMINISTRATEUR: 'Administrateur',
  RESPONSABLE_MAINTENANCE: 'Responsable de maintenance',
  AGENT_CONTROLE: 'Agent de contrôle',
  TECHNICIEN: 'Technicien',
}

interface FormulaireUtilisateur {
  nom: string
  prenom: string
  email: string
  motDePasse: string
  typeUtilisateur: TypeUtilisateur
}

const formulaireInitial: FormulaireUtilisateur = {
  nom: '',
  prenom: '',
  email: '',
  motDePasse: '',
  typeUtilisateur: 'TECHNICIEN',
}

function estProtege(utilisateur: Utilisateur): boolean {
  return (
    utilisateur.typeUtilisateur === 'ADMINISTRATEUR'
    || utilisateur.email.toLowerCase()
      === EMAIL_RESPONSABLE_PROTEGE
  )
}

function obtenirInitiales(utilisateur: Utilisateur): string {
  return `${utilisateur.prenom.charAt(0)}${utilisateur.nom.charAt(0)}`
    .toUpperCase()
}

export default function UtilisateursPage() {
  const [utilisateurs, setUtilisateurs] =
    useState<Utilisateur[]>([])
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [suppressionId, setSuppressionId] =
    useState<number | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)
  const [dialogueOuvert, setDialogueOuvert] = useState(false)
  const [utilisateurModifie, setUtilisateurModifie] =
    useState<Utilisateur | null>(null)
  const [formulaire, setFormulaire] =
    useState<FormulaireUtilisateur>(formulaireInitial)

  const chargerUtilisateurs = useCallback(async () => {
    try {
      setChargement(true)
      setErreur(null)
      const resultat = await listerUtilisateurs()
      setUtilisateurs(
        resultat.filter((utilisateur) => utilisateur.actif),
      )
    } catch (cause) {
      console.error(cause)
      setErreur(
        'Impossible de charger les utilisateurs. Vérifie que le backend est démarré.',
      )
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    void chargerUtilisateurs()
  }, [chargerUtilisateurs])

  const modifierChamp = <K extends keyof FormulaireUtilisateur>(
    champ: K,
    valeur: FormulaireUtilisateur[K],
  ) => {
    setFormulaire((ancien) => ({ ...ancien, [champ]: valeur }))
  }

  const ouvrirCreation = () => {
    setErreur(null)
    setSucces(null)
    setUtilisateurModifie(null)
    setFormulaire(formulaireInitial)
    setDialogueOuvert(true)
  }

  const ouvrirModification = (utilisateur: Utilisateur) => {
    setErreur(null)
    setSucces(null)
    setUtilisateurModifie(utilisateur)
    setFormulaire({
      nom: utilisateur.nom,
      prenom: utilisateur.prenom,
      email: utilisateur.email,
      motDePasse: '',
      typeUtilisateur: utilisateur.typeUtilisateur,
    })
    setDialogueOuvert(true)
  }

  const fermerDialogue = () => {
    if (enregistrement) return
    setDialogueOuvert(false)
    setUtilisateurModifie(null)
    setFormulaire(formulaireInitial)
  }

  const enregistrer = async () => {
    const nom = formulaire.nom.trim()
    const prenom = formulaire.prenom.trim()
    const email = formulaire.email.trim().toLowerCase()
    const motDePasse = formulaire.motDePasse

    if (!nom || !prenom || !email) {
      setErreur('Le nom, le prénom et l’adresse e-mail sont obligatoires.')
      return
    }

    if (!utilisateurModifie && !motDePasse) {
      setErreur('Le mot de passe est obligatoire à la création.')
      return
    }

    if (motDePasse && motDePasse.length < 8) {
      setErreur('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }

    try {
      setEnregistrement(true)
      setErreur(null)
      setSucces(null)

      if (utilisateurModifie) {
        await modifierUtilisateur(utilisateurModifie.id, {
          nom,
          prenom,
          email,
          typeUtilisateur: formulaire.typeUtilisateur,
          ...(motDePasse ? { motDePasse } : {}),
        })
        setSucces('L’utilisateur a été modifié avec succès.')
      } else {
        await creerUtilisateur({
          nom,
          prenom,
          email,
          motDePasse,
          typeUtilisateur: formulaire.typeUtilisateur,
        })
        setSucces('L’utilisateur a été ajouté avec succès.')
      }

      setDialogueOuvert(false)
      setUtilisateurModifie(null)
      setFormulaire(formulaireInitial)
      await chargerUtilisateurs()
    } catch (cause) {
      console.error(cause)
      setErreur(
        "L'opération a échoué. Vérifie que l’adresse e-mail n’est pas déjà utilisée.",
      )
    } finally {
      setEnregistrement(false)
    }
  }

  const supprimer = async (utilisateur: Utilisateur) => {
    if (estProtege(utilisateur)) return

    const confirmation = window.confirm(
      `Voulez-vous supprimer ${utilisateur.prenom} ${utilisateur.nom} ?`,
    )
    if (!confirmation) return

    try {
      setSuppressionId(utilisateur.id)
      setErreur(null)
      setSucces(null)
      await supprimerUtilisateur(utilisateur.id)
      setUtilisateurs((liste) =>
        liste.filter((element) => element.id !== utilisateur.id),
      )
      setSucces('L’utilisateur a été supprimé avec succès.')
    } catch (cause) {
      console.error(cause)
      setErreur('Impossible de supprimer cet utilisateur.')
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
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Gestion des utilisateurs
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: 13 }}>
            Ajoutez, modifiez ou supprimez les comptes SmartPump.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Actualiser">
            <IconButton onClick={() => void chargerUtilisateurs()}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={ouvrirCreation}
          >
            Ajouter un utilisateur
          </Button>
        </Stack>
      </Stack>

      {erreur && <Alert severity="error" sx={{ mb: 2 }}>{erreur}</Alert>}
      {succes && <Alert severity="success" sx={{ mb: 2 }}>{succes}</Alert>}

      {chargement ? (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Utilisateur</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rôle</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {utilisateurs.map((utilisateur) => {
                const protege = estProtege(utilisateur)
                return (
                  <TableRow key={utilisateur.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center' }}>
                        <Avatar sx={{ width: 34, height: 34, fontSize: 13 }}>
                          {obtenirInitiales(utilisateur)}
                        </Avatar>
                        <Typography sx={{ fontWeight: 650 }}>
                          {utilisateur.prenom} {utilisateur.nom}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{utilisateur.email}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={libellesRoles[utilisateur.typeUtilisateur]}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Modifier">
                        <IconButton onClick={() => ouvrirModification(utilisateur)}>
                          <EditOutlinedIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip
                        title={protege ? 'Ce compte est protégé' : 'Supprimer'}
                      >
                        <span>
                          <IconButton
                            color="error"
                            disabled={protege || suppressionId === utilisateur.id}
                            onClick={() => void supprimer(utilisateur)}
                          >
                            {suppressionId === utilisateur.id
                              ? <CircularProgress size={20} />
                              : <DeleteOutlinedIcon />}
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogueOuvert} onClose={fermerDialogue} fullWidth maxWidth="sm">
        <DialogTitle>
          {utilisateurModifie ? 'Modifier l’utilisateur' : 'Ajouter un utilisateur'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Nom"
              value={formulaire.nom}
              onChange={(event) => modifierChamp('nom', event.target.value)}
              required
            />
            <TextField
              label="Prénom"
              value={formulaire.prenom}
              onChange={(event) => modifierChamp('prenom', event.target.value)}
              required
            />
            <TextField
              label="Adresse e-mail"
              type="email"
              value={formulaire.email}
              disabled={utilisateurModifie?.email.toLowerCase() === EMAIL_RESPONSABLE_PROTEGE}
              onChange={(event) => modifierChamp('email', event.target.value)}
              required
            />
            <TextField
              label={utilisateurModifie ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe'}
              type="password"
              value={formulaire.motDePasse}
              onChange={(event) => modifierChamp('motDePasse', event.target.value)}
              required={!utilisateurModifie}
            />
            <TextField
              select
              label="Rôle"
              value={formulaire.typeUtilisateur}
              disabled={Boolean(
                utilisateurModifie
                && estProtege(utilisateurModifie),
              )}
              onChange={(event) =>
                modifierChamp(
                  'typeUtilisateur',
                  event.target.value as TypeUtilisateur,
                )}
              required
            >
              {Object.entries(libellesRoles).map(([valeur, libelle]) => (
                <MenuItem key={valeur} value={valeur}>
                  {libelle}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={fermerDialogue} disabled={enregistrement}>
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={() => void enregistrer()}
            disabled={enregistrement}
          >
            {enregistrement ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
