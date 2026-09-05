import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  TextField,
  Typography,
} from "@mui/material";
import { creerSuivi } from "../api/suiviApi";
import type {
  SuiviJournalier,
  SuiviJournalierCreationRequest,
} from "../types/suivi.types";

interface SuiviJournalierFormProps {
  tourneeId: number;
  titreTournee?: string;
  onSuiviCree?: (suivi: SuiviJournalier) => void;
}

const valeurInitiale: Omit<
  SuiviJournalierCreationRequest,
  "tourneeId"
> = {
  dateSuivi: new Date().toISOString().slice(0, 10),
  indexCompteurPrecedent: null,
  indexCompteurActuel: null,
  energieActiveConsommee: null,
  energieReactive: null,
  tempsMarcheTotal: null,
  volumeEauPompee: null,
  volumeEstime: false,
  observations: "",
  evenementsParticuliers: "",
};

export default function SuiviJournalierForm({
  tourneeId,
  titreTournee,
  onSuiviCree,
}: SuiviJournalierFormProps) {
  const [formulaire, setFormulaire] = useState(valeurInitiale);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  function modifierNombre(
    champ:
      | "indexCompteurPrecedent"
      | "indexCompteurActuel"
      | "energieActiveConsommee"
      | "energieReactive"
      | "tempsMarcheTotal"
      | "volumeEauPompee",
    valeur: string,
  ) {
    setFormulaire((ancien) => ({
      ...ancien,
      [champ]: valeur === "" ? null : Number(valeur),
    }));
  }

  async function soumettre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur("");
    setSucces("");

    if (
      formulaire.indexCompteurPrecedent !== null &&
      formulaire.indexCompteurActuel !== null &&
      formulaire.indexCompteurActuel <
        formulaire.indexCompteurPrecedent
    ) {
      setErreur(
        "L'index actuel doit etre superieur ou egal a l'index precedent.",
      );
      return;
    }

    try {
      setChargement(true);

      const suiviCree = await creerSuivi({
        tourneeId,
        ...formulaire,
      });

      setSucces("Le suivi journalier a ete enregistre.");
      onSuiviCree?.(suiviCree);
    } catch {
      setErreur(
        "Impossible d'enregistrer le suivi journalier. Verifie que la tournee est en cours et qu'elle ne possede pas deja un suivi.",
      );
    } finally {
      setChargement(false);
    }
  }

  return (
    <Box
      component="form"
      onSubmit={soumettre}
      sx={{ display: "grid", gap: 2 }}
    >
      <Box>
        <Typography variant="h6">
          Saisie du suivi journalier
        </Typography>

        {titreTournee && (
          <Typography variant="body2" color="text.secondary">
            Tournee : {titreTournee}
          </Typography>
        )}
      </Box>

      {erreur && <Alert severity="error">{erreur}</Alert>}
      {succes && <Alert severity="success">{succes}</Alert>}

      <TextField
        label="Date du suivi"
        type="date"
        required
        value={formulaire.dateSuivi}
        onChange={(event) =>
          setFormulaire((ancien) => ({
            ...ancien,
            dateSuivi: event.target.value,
          }))
        }
        slotProps={{ inputLabel: { shrink: true } }}
      />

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
          label="Index compteur precedent"
          type="number"
          value={formulaire.indexCompteurPrecedent ?? ""}
          onChange={(event) =>
            modifierNombre(
              "indexCompteurPrecedent",
              event.target.value,
            )
          }
          slotProps={{ htmlInput: { min: 0, step: "any" } }}
        />

        <TextField
          label="Index compteur actuel"
          type="number"
          value={formulaire.indexCompteurActuel ?? ""}
          onChange={(event) =>
            modifierNombre(
              "indexCompteurActuel",
              event.target.value,
            )
          }
          slotProps={{ htmlInput: { min: 0, step: "any" } }}
        />

        <TextField
          label="Energie active consommee"
          type="number"
          value={formulaire.energieActiveConsommee ?? ""}
          onChange={(event) =>
            modifierNombre(
              "energieActiveConsommee",
              event.target.value,
            )
          }
          slotProps={{ htmlInput: { min: 0, step: "any" } }}
        />

        <TextField
          label="Energie reactive"
          type="number"
          value={formulaire.energieReactive ?? ""}
          onChange={(event) =>
            modifierNombre("energieReactive", event.target.value)
          }
          slotProps={{ htmlInput: { min: 0, step: "any" } }}
        />

        <TextField
          label="Temps de marche total"
          type="number"
          value={formulaire.tempsMarcheTotal ?? ""}
          onChange={(event) =>
            modifierNombre("tempsMarcheTotal", event.target.value)
          }
          slotProps={{ htmlInput: { min: 0, step: "any" } }}
        />

        <TextField
          label="Volume d'eau pompee"
          type="number"
          value={formulaire.volumeEauPompee ?? ""}
          onChange={(event) =>
            modifierNombre("volumeEauPompee", event.target.value)
          }
          slotProps={{ htmlInput: { min: 0, step: "any" } }}
        />
      </Box>

      <FormControlLabel
        control={
          <Checkbox
            checked={formulaire.volumeEstime}
            onChange={(event) =>
              setFormulaire((ancien) => ({
                ...ancien,
                volumeEstime: event.target.checked,
              }))
            }
          />
        }
        label="Le volume d'eau est estime"
      />

      <TextField
        label="Observations"
        multiline
        minRows={3}
        value={formulaire.observations}
        onChange={(event) =>
          setFormulaire((ancien) => ({
            ...ancien,
            observations: event.target.value,
          }))
        }
      />

      <TextField
        label="Evenements particuliers"
        multiline
        minRows={3}
        value={formulaire.evenementsParticuliers}
        onChange={(event) =>
          setFormulaire((ancien) => ({
            ...ancien,
            evenementsParticuliers: event.target.value,
          }))
        }
      />

      <Button
        type="submit"
        variant="contained"
        disabled={chargement}
      >
        {chargement
          ? "Enregistrement..."
          : "Enregistrer le suivi"}
      </Button>
    </Box>
  );
}