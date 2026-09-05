import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import LoginIcon from '@mui/icons-material/Login'
import axios from 'axios'
import { connecter } from '../api/authApi'
import type {
  ConnexionRequest,
  UtilisateurConnecte,
} from '../types/auth.types'

interface LoginPageProps {
  onConnexion: (utilisateur: UtilisateurConnecte) => void
}

export default function LoginPage({
  onConnexion,
}: LoginPageProps) {
  const [erreur, setErreur] = useState('')
  const [seSouvenir, setSeSouvenir] = useState(
    () => localStorage.getItem('smartpump_email') !== null,
  )

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ConnexionRequest>({
    defaultValues: {
      email: localStorage.getItem('smartpump_email') ?? '',
      motDePasse: '',
    },
  })

  const soumettre = async (donnees: ConnexionRequest) => {
    setErreur('')

    try {
      const resultat = await connecter(donnees)

      if (seSouvenir) {
        localStorage.setItem('smartpump_email', donnees.email.trim())
      } else {
        localStorage.removeItem('smartpump_email')
      }

      localStorage.setItem(
        'smartpump-token',
        resultat.token,
      )

      onConnexion(resultat.utilisateur)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErreur(
          error.response?.data?.message
            ?? 'Impossible de communiquer avec le serveur',
        )
      } else {
        setErreur('Une erreur inattendue est survenue')
      }
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: { xs: 0, sm: 3 },
        backgroundImage:
          `linear-gradient(
            rgba(3, 4, 94, 0.58),
            rgba(0, 119, 182, 0.48)
          ),
          url('/images/login-background.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <Paper
        elevation={0}
        sx={{
         width: { xs: 360, sm: 520 },
maxWidth: 'none',
maxHeight: 320,
          minHeight: { xs: 'auto', sm: 660 },
          borderRadius: 4,
          overflow: 'hidden',
bgcolor: 'rgba(255, 255, 255, 0.1)',backdropFilter: 'blur(5px)',
WebkitBackdropFilter: 'blur(5px)',
border: '1px solid rgba(255, 255, 255, 0.38)',          boxShadow:
            '0 24px 60px rgba(3, 4, 94, 0.25)',
        }}
      >
        {/* Formulaire de connexion */}
        <Box
          component="form"
          onSubmit={handleSubmit(soumettre)}
          sx={{
            minHeight: { xs: 'auto', sm: 660 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: { xs: 3, sm: 7 },
            py: { xs: 5, sm: 6 },
            bgcolor: 'transparent',
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 480 }}>
            {/* Logo */}
            <Box
              component="img"
              src="/images/logo-smartpump.png"
              alt="Logo SmartPump"
              sx={{
                display: 'block',
               width: { xs: 280, sm: 380 },
maxHeight: 260,
                objectFit: 'contain',
                mx: 'auto',
                mb: 2.5,
                filter:
                  'drop-shadow(0 8px 16px rgba(3, 4, 94, 0.18))',
              }}
            />

            <Typography
              component="h2"
              sx={{
                color: '#000000',
                textAlign: 'center',
                fontSize: { xs: 30, sm: 36 },
                fontWeight: 900,
                letterSpacing: '-0.5px',
              }}
            >
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                mt: 1,
                mb: 4,
                textAlign: 'center',
                fontSize: 14,
              }}
            >
              Connectez-vous pour accéder à votre espace de gestion.
            </Typography>

            {erreur && (
              <Alert
                severity="error"
                onClose={() => setErreur('')}
                sx={{
                  mb: 2.5,
                  borderRadius: 2,
                }}
              >
                {erreur}
              </Alert>
            )}

            <Stack spacing={2.5}>
              <TextField
                label="Adresse e-mail"
                type="email"
                fullWidth
                autoFocus
                autoComplete="email"
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register('email', {
                  required:
                    "L'adresse e-mail est obligatoire",
                })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2.5,
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(5px)',
                  },
                }}
              />

              <TextField
                label="Mot de passe"
                type="password"
                fullWidth
                autoComplete="current-password"
                error={Boolean(errors.motDePasse)}
                helperText={errors.motDePasse?.message}
                {...register('motDePasse', {
                  required:
                    'Le mot de passe est obligatoire',
                  minLength: {
                    value: 8,
                    message:
                      'Le mot de passe doit contenir au moins 8 caractères',
                  },
                })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2.5,
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(5px)',
                  },
                }}
              />

              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mt: -1,
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={seSouvenir}
                      onChange={(evenement) =>
                        setSeSouvenir(evenement.target.checked)
                      }
                      size="small"
                    />
                  }
                  label="Se souvenir de moi"
                  sx={{
                    mr: 1,
                    '& .MuiFormControlLabel-label': {
                      fontSize: 13,
                    },
                  }}
                />

                <Link
                  href="/mot-de-passe-oublie"
                  underline="hover"
                  sx={{
                    flexShrink: 0,
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#024264',
                  }}
                >
                  Mot de passe oublié ?
                </Link>
              </Stack>

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? (
                    <CircularProgress
                      size={20}
                      color="inherit"
                    />
                  ) : (
                    <LoginIcon />
                  )
                }
                sx={{
                  minHeight: 52,
                  borderRadius: 2.5,
                  color: '#191a56',
                  fontSize: 15,
                  fontWeight: 800,
                  textTransform: 'none',
                background:
  'linear-gradient(90deg, #9ca9b8 0%, #eaeff4 50%, #9ca9b8 100%)',
                  boxShadow:
                    '0 10px 24px rgba(0, 119, 182, 0.25)',
                  '&:hover': {
                    background:
  'linear-gradient(135deg, #ffffff, #d1d5db, #a8a8a8)',
                    boxShadow:
                      '0 12px 28px rgba(0, 119, 182, 0.35)',
                  },
                }}
              >
                {isSubmitting
                  ? 'Connexion...'
                  : 'Se connecter'}
              </Button>
            </Stack>

            <Typography
              color="text.secondary"
              sx={{
                mt: 4,
                textAlign: 'center',
                fontSize: 12,
              }}
            >
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  )
}