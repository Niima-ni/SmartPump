import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { creerControlePompe } from "../api/controlePompeApi";
import type {
  ControlePompe,
  ControlePompeCreationRequest,
  GraviteAnomalie,
} from "../types/controlePompe.types";
import axios from "axios";

interface ControlePompeFormProps {
  tourneeId: number;
  pompeId: number;
  numeroPompe: string;
  nomPompe: string;
  onControleCree: (controle: ControlePompe) => void;
  onAnnuler: () => void;
}

interface FormulaireControle {
  heuresFonctionnement: string;
  cosPhi: string;
  courant: string;
  temperature: string;
  vibration: string;
  debitMesure: string;
  anomalieObservee: boolean;
  typeAnomalie: string;
  autreTypeAnomalie: string;
  descriptionAnomalie: string;
  graviteAnomalie: "" | GraviteAnomalie;
  observations: string;
}

const valeursInitiales: FormulaireControle = {
  heuresFonctionnement: "",
  cosPhi: "",
  courant: "",
  temperature: "",
  vibration: "",
  debitMesure: "",
  anomalieObservee: false,
  typeAnomalie: "",
  autreTypeAnomalie: "",
  descriptionAnomalie: "",
  graviteAnomalie: "",
  observations: "",
};

function convertirNombre(
  valeur: string
): number | undefined {
  if (valeur.trim() === "") {
    return undefined;
  }

  return Number(valeur);
}

export default function ControlePompeForm({
  tourneeId,
  pompeId,
  numeroPompe,
  nomPompe,
  onControleCree,
  onAnnuler,
}: ControlePompeFormProps) {
  const [formulaire, setFormulaire] =
    useState<FormulaireControle>(valeursInitiales);

  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const modifierChamp = (
    champ: keyof FormulaireControle,
    valeur: string | boolean
  ) => {
    setFormulaire((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }));
  };

  const typeAnomalieFinal =
    formulaire.typeAnomalie === "AUTRE"
      ? formulaire.autreTypeAnomalie.trim()
      : formulaire.typeAnomalie.trim();

  const enregistrer = async (
    evenement: FormEvent<HTMLFormElement>
  ) => {
    evenement.preventDefault();
    setErreur("");

    const mesuresObligatoires = [
      formulaire.heuresFonctionnement,
      formulaire.cosPhi,
      formulaire.courant,
      formulaire.temperature,
      formulaire.vibration,
      formulaire.debitMesure,
    ]

    if (
      mesuresObligatoires.some(
        (valeur) => valeur.trim() === "",
      )
    ) {
      setErreur(
        "Toutes les mesures du controle sont obligatoires.",
      )
      return
    }

    if (
      mesuresObligatoires.some(
        (valeur) => !Number.isFinite(Number(valeur)),
      )
    ) {
      setErreur(
        "Toutes les mesures doivent etre des nombres valides.",
      )
      return
    }

    if (
      Number(formulaire.heuresFonctionnement) < 0 ||
      Number(formulaire.courant) < 0 ||
      Number(formulaire.temperature) < 0 ||
      Number(formulaire.vibration) < 0 ||
      Number(formulaire.debitMesure) < 0
    ) {
      setErreur(
        "Les mesures ne peuvent pas etre negatives.",
      )
      return
    }

    if (
      formulaire.cosPhi !== "" &&
      (Number(formulaire.cosPhi) < 0 ||
        Number(formulaire.cosPhi) > 1)
    ) {
      setErreur("Le cos Phi doit etre compris entre 0 et 1.");
      return;
    }

    if (
      formulaire.anomalieObservee &&
      (!typeAnomalieFinal ||
        !formulaire.descriptionAnomalie.trim() ||
        !formulaire.graviteAnomalie)
    ) {
      setErreur(
        formulaire.typeAnomalie === "AUTRE" &&
          !formulaire.autreTypeAnomalie.trim()
          ? "Precisez le type de l'autre anomalie."
          : "Renseignez le type, la description et la gravite de l'anomalie."
      );
      return;
    }

    const request: ControlePompeCreationRequest = {
      tourneeId,
      pompeId,
      heuresFonctionnement: convertirNombre(
        formulaire.heuresFonctionnement
      ),
      cosPhi: convertirNombre(formulaire.cosPhi),
      courant: convertirNombre(formulaire.courant),
      temperature: convertirNombre(
        formulaire.temperature
      ),
      vibration: convertirNombre(formulaire.vibration),
      debitMesure: convertirNombre(formulaire.debitMesure),
      anomalieObservee: formulaire.anomalieObservee,
      observations:
        formulaire.observations.trim() || undefined,
    };

    if (formulaire.anomalieObservee) {
      request.typeAnomalie = typeAnomalieFinal;

      request.descriptionAnomalie =
        formulaire.descriptionAnomalie.trim();

      request.graviteAnomalie =
        formulaire.graviteAnomalie || undefined;
    }

    try {
      setChargement(true);

      const controleCree =
        await creerControlePompe(request);

      onControleCree(controleCree);
    } catch (cause) {
      console.error("Erreur creation controle :", cause);

      if (axios.isAxiosError(cause)) {
        const reponse = cause.response?.data;

        if (typeof reponse === "string") {
          setErreur(reponse);
        } else {
          setErreur(
            reponse?.message ??
              reponse?.erreur ??
              reponse?.error ??
              `Impossible d'enregistrer le controle (HTTP ${
                cause.response?.status ?? "inconnu"
              }).`
          );
        }
      } else {
        setErreur(
          "Une erreur inattendue s'est produite pendant l'enregistrement."
        );
      }
    } finally {
      setChargement(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={enregistrer}
      sx={{
        mt: 2,
        p: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      <Typography variant="h6" sx={{ mb: 2 }}>
        Controle de {numeroPompe} - {nomPompe}
      </Typography>

      {erreur && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {erreur}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, 1fr)",
          },
          gap: 2,
        }}
      >
        <TextField
          required
          label="Heures de fonctionnement cumulees (h)"
          type="number"
          value={formulaire.heuresFonctionnement}
          onChange={(event) =>
            modifierChamp(
              "heuresFonctionnement",
              event.target.value
            )
          }
          helperText="Nombre total d'heures affiche sur le compteur de la pompe"
          slotProps={{
            htmlInput: {
              min: 0,
              step: "any",
            },
          }}
        />

        <TextField
          required
          label="Facteur de puissance - Cos Phi (0 a 1)"
          type="number"
          value={formulaire.cosPhi}
          onChange={(event) =>
            modifierChamp("cosPhi", event.target.value)
          }
          helperText="Valeur comprise entre 0 et 1"
          slotProps={{
            htmlInput: {
              min: 0,
              max: 1,
              step: "any",
            },
          }}
        />

        <TextField
          required
          label="Courant electrique (A)"
          type="number"
          value={formulaire.courant}
          onChange={(event) =>
            modifierChamp("courant", event.target.value)
          }
          slotProps={{
            htmlInput: {
              min: 0,
              step: "any",
            },
          }}
        />

        <TextField
          required
          label="Temperature du moteur (°C)"
          type="number"
          value={formulaire.temperature}
          onChange={(event) =>
            modifierChamp("temperature", event.target.value)
          }
          slotProps={{
            htmlInput: {
              min: 0,
              step: "any",
            },
          }}
        />

        <TextField
          required
          label="Vibration mesuree (mm/s)"
          type="number"
          value={formulaire.vibration}
          onChange={(event) =>
            modifierChamp("vibration", event.target.value)
          }
          slotProps={{
            htmlInput: {
              min: 0,
              step: "any",
            },
          }}
        />

        <TextField
          required
          label="Debit mesure (m³/h)"
          type="number"
          value={formulaire.debitMesure}
          onChange={(event) =>
            modifierChamp("debitMesure", event.target.value)
          }
          slotProps={{
            htmlInput: {
              min: 0,
              step: "any",
            },
          }}
        />
      </Box>

      <FormControlLabel
        sx={{ mt: 2 }}
        control={
          <Switch
            checked={formulaire.anomalieObservee}
            onChange={(event) =>
              modifierChamp(
                "anomalieObservee",
                event.target.checked
              )
            }
          />
        }
        label="Anomalie observee"
      />

      {formulaire.anomalieObservee && (
        <Stack spacing={2} sx={{ mt: 2 }}>
          <FormControl required fullWidth>
            <InputLabel id="type-anomalie-label">
              Type d'anomalie
            </InputLabel>

            <Select
              labelId="type-anomalie-label"
              label="Type d'anomalie"
              value={formulaire.typeAnomalie}
              onChange={(event) => {
                modifierChamp(
                  "typeAnomalie",
                  event.target.value
                );

                if (event.target.value !== "AUTRE") {
                  modifierChamp("autreTypeAnomalie", "");
                }
              }}
            >
              <MenuItem value="ETAT_VISUEL_DEGRADE">
                Etat visuel general degrade
              </MenuItem>

              <MenuItem value="FUITE">
                Fuite ou probleme d'etancheite
              </MenuItem>

              <MenuItem value="ROULEMENT_PALIER">
                Probleme de roulement ou palier
              </MenuItem>

              <MenuItem value="GARNITURE_MECANIQUE">
                Probleme de garniture mecanique
              </MenuItem>

              <MenuItem value="DESALIGNEMENT">
                Desalignement pompe-moteur
              </MenuItem>

              <MenuItem value="LUBRIFICATION">
                Lubrification ou niveau d'huile
              </MenuItem>

              <MenuItem value="IMPULSEUR_ROUE">
                Probleme d'impulseur ou de roue
              </MenuItem>

              <MenuItem value="VIBRATION_BRUIT">
                Vibrations ou bruit anormal
              </MenuItem>

              <MenuItem value="PRESSION_ANORMALE">
                Pression anormale
              </MenuItem>

              <MenuItem value="DEBIT_ANORMAL">
                Debit de fonctionnement anormal
              </MenuItem>

              <MenuItem value="SURCHAUFFE">
                Surchauffe du moteur
              </MenuItem>

              <MenuItem value="PROBLEME_ELECTRIQUE">
                Probleme electrique
              </MenuItem>

              <MenuItem value="AUTRE">
                Autre anomalie
              </MenuItem>
            </Select>
          </FormControl>

          {formulaire.typeAnomalie === "AUTRE" && (
            <TextField
              required
              fullWidth
              size="small"
              label="Autre type d'anomalie"
              placeholder="Exemple : corrosion du support"
              value={formulaire.autreTypeAnomalie}
              onChange={(event) =>
                modifierChamp(
                  "autreTypeAnomalie",
                  event.target.value
                )
              }
              helperText="Ecrivez uniquement le type qui ne figure pas dans la liste."
            />
          )}

          <TextField
            required
            multiline
            minRows={2}
            label="Description de l'anomalie"
            value={formulaire.descriptionAnomalie}
            onChange={(event) =>
              modifierChamp(
                "descriptionAnomalie",
                event.target.value
              )
            }
          />

          <FormControl required fullWidth>
            <InputLabel>Gravite</InputLabel>

            <Select
              label="Gravite"
              value={formulaire.graviteAnomalie}
              onChange={(event) =>
                modifierChamp(
                  "graviteAnomalie",
                  event.target.value
                )
              }
            >
              <MenuItem value="FAIBLE">Faible</MenuItem>
              <MenuItem value="MOYENNE">Moyenne</MenuItem>
              <MenuItem value="ELEVEE">Elevee</MenuItem>
              <MenuItem value="CRITIQUE">Critique</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      )}

      <TextField
        fullWidth
        multiline
        minRows={2}
        label="Observations et actions recommandees"
        value={formulaire.observations}
        onChange={(event) =>
          modifierChamp(
            "observations",
            event.target.value
          )
        }
        sx={{ mt: 2 }}
      />

      <Stack
        direction="row"
        spacing={1}
        sx={{
          mt: 2,
          justifyContent: "flex-end",
        }}
      >
        <Button
          type="button"
          color="inherit"
          onClick={onAnnuler}
          disabled={chargement}
        >
          Annuler
        </Button>

        <Button
          type="submit"
          variant="contained"
          disabled={chargement}
          startIcon={
            chargement ? (
              <CircularProgress size={18} color="inherit" />
            ) : undefined
          }
        >
          {chargement
            ? "Enregistrement..."
            : "Enregistrer le controle"}
        </Button>
      </Stack>
    </Box>
  );
}