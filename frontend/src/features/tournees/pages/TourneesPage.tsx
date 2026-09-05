import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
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
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import RefreshIcon from "@mui/icons-material/Refresh";
import RouteIcon from "@mui/icons-material/Route";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import WaterIcon from "@mui/icons-material/Water";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import DownloadIcon from "@mui/icons-material/Download";
import SearchIcon from "@mui/icons-material/Search";

import {
  affecterAgentControle,
  creerTournee,
  modifierStatutTournee,
  obtenirMesTournees,
  obtenirTournees,
  telechargerRapportTourneePdf,
} from "../api/tourneeApi";
import { listerStations } from "../../stations/api/stationApi";
import { listerAgentsControle } from "../../utilisateurs/api/utilisateurApi";
import { listerPompesParStation } from "../../pompes/api/pompeApi";
import ControlePompeForm from "../../controles/components/ControlePompeForm";
import { obtenirControlesParTournee } from "../../controles/api/controlePompeApi";

import type { StatutTournee, Tournee } from "../types/tournee.types";
import type { Station } from "../../stations/types/station.types";
import type { Utilisateur } from "../../utilisateurs/types/utilisateur.types";
import type { UtilisateurConnecte } from "../../auth/types/auth.types";
import type { Pompe } from "../../pompes/types/pompe.types";
import type { ControlePompe } from "../../controles/types/controlePompe.types";
import axios from "axios";

interface TourneesPageProps {
  utilisateur: UtilisateurConnecte;
}

interface FormulaireTournee {
  titre: string;
  stationId: string;
  datePrevue: string;
  observationsGenerales: string;
  technicienId: string;
}

const formulaireInitial: FormulaireTournee = {
  titre: "",
  stationId: "",
  datePrevue: "",
  observationsGenerales: "",
  technicienId: "",
};

const libellesStatut: Record<StatutTournee, string> = {
  PLANIFIEE: "Planifiee",
  AFFECTEE: "Affectee",
  EN_COURS: "En cours",
  TERMINEE: "Terminee",
  ANNULEE: "Annulee",
};

const couleursStatut: Record<
  StatutTournee,
  "info" | "primary" | "warning" | "success" | "error"
> = {
  PLANIFIEE: "info",
  AFFECTEE: "primary",
  EN_COURS: "warning",
  TERMINEE: "success",
  ANNULEE: "error",
};

function formaterDate(date: unknown): string {
  if (!date) return 'Date non renseignée'

  const valeur = Array.isArray(date)
    ? new Date(
        Number(date[0]),
        Number(date[1]) - 1,
        Number(date[2]),
        Number(date[3] ?? 0),
        Number(date[4] ?? 0),
        Number(date[5] ?? 0),
      )
    : new Date(
        typeof date === 'string'
          ? date.replace(' ', 'T')
          : date as number,
      )

  return Number.isNaN(valeur.getTime())
    ? 'Date non renseignée'
    : valeur.toLocaleString('fr-FR')
}

function obtenirNomTechnicien(tournee: Tournee): string {
  if (tournee.agentControleId == null) {
    return "Non affecte";
  }

  const nomComplet = `${
    tournee.prenomAgentControle ?? ""
  } ${tournee.nomAgentControle ?? ""}`.trim();

  return nomComplet || "Agent de controle affecte";
}

export default function TourneesPage({ utilisateur }: TourneesPageProps) {
  const estAgentControle = utilisateur.typeUtilisateur === "AGENT_CONTROLE";

  const [tournees, setTournees] = useState<Tournee[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [techniciens, setTechniciens] = useState<Utilisateur[]>([]);

  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [affectationEnCours, setAffectationEnCours] = useState(false);

  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);

  const [dialogueCreationOuvert, setDialogueCreationOuvert] = useState(false);
  const [dialogueAffectationOuvert, setDialogueAffectationOuvert] =
    useState(false);
  const [dialogueDetailsOuvert, setDialogueDetailsOuvert] = useState(false);

  const [formulaire, setFormulaire] =
    useState<FormulaireTournee>(formulaireInitial);

  const [tourneeAffectee, setTourneeAffectee] = useState<Tournee | null>(null);
  const [technicienAffectationId, setTechnicienAffectationId] = useState("");

  const [tourneeOuverte, setTourneeOuverte] = useState<Tournee | null>(null);
  const [pompesTournee, setPompesTournee] = useState<Pompe[]>([]);
  const [chargementPompes, setChargementPompes] = useState(false);
  const [demarrageEnCours, setDemarrageEnCours] = useState(false);
  const [controlesTournee, setControlesTournee] = useState<ControlePompe[]>([]);
  const [chargementControles, setChargementControles] = useState(false);
  const [pompeEnControle, setPompeEnControle] = useState<Pompe | null>(null);
  const [terminaisonEnCours, setTerminaisonEnCours] = useState(false);
  const [telechargementPdf, setTelechargementPdf] = useState(false);

  const [recherche, setRecherche] = useState("");

  const chargerDonnees = useCallback(async () => {
    try {
      setChargement(true);
      setErreur(null);

      if (estAgentControle) {
        const donneesTournees = await obtenirMesTournees(utilisateur.id);

        setTournees(donneesTournees);
        setStations([]);
        setTechniciens([]);
        return;
      }

      const [donneesTournees, donneesStations, donneesAgentsControle] =
        await Promise.all([
          obtenirTournees(),
          listerStations(),
          listerAgentsControle(),
        ]);

      setTournees(donneesTournees);
      setStations(donneesStations);
      setTechniciens(donneesAgentsControle);
    } catch (erreurChargement) {
      console.error(erreurChargement);

      setErreur(
        estAgentControle
          ? "Impossible de charger vos tournees affectees."
          : "Impossible de charger les tournees, les stations ou les agents de controle.",
      );
    } finally {
      setChargement(false);
    }
  }, [estAgentControle, utilisateur.id]);

  useEffect(() => {
    void chargerDonnees();
  }, [chargerDonnees]);

  const tourneesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase()

    if (!terme) {
      return tournees
    }

    return tournees.filter((tournee) =>
      [
        tournee.titre,
        tournee.nomStation,
        tournee.nomAgentControle,
        tournee.prenomAgentControle,
        tournee.nomResponsable,
        tournee.prenomResponsable,
        tournee.statut,
      ].some((valeur) =>
        valeur?.toLowerCase().includes(terme),
      ),
    )
  }, [tournees, recherche])

  const idsPompesControlees = useMemo(
    () => new Set(controlesTournee.map((controle) => controle.pompeId)),
    [controlesTournee],
  );

  const nombrePompesControlees = pompesTournee.filter((pompe) =>
    idsPompesControlees.has(pompe.id),
  ).length;

  const toutesLesPompesControlees =
    pompesTournee.length > 0 &&
    nombrePompesControlees === pompesTournee.length;

  const modifierChamp = (champ: keyof FormulaireTournee, valeur: string) => {
    setFormulaire((ancienFormulaire) => ({
      ...ancienFormulaire,
      [champ]: valeur,
    }));
  };

  const ouvrirCreation = () => {
    setFormulaire(formulaireInitial);
    setErreur(null);
    setSucces(null);
    setDialogueCreationOuvert(true);
  };

  const fermerCreation = () => {
    if (enregistrement) {
      return;
    }

    setDialogueCreationOuvert(false);
    setFormulaire(formulaireInitial);
  };

  const enregistrerTournee = async () => {
    const titre = formulaire.titre.trim();

    if (!titre || !formulaire.stationId || !formulaire.datePrevue) {
      setErreur("Le titre, la station et la date prevue sont obligatoires.");
      return;
    }

    try {
      setEnregistrement(true);
      setErreur(null);
      setSucces(null);

      const nouvelleTournee = await creerTournee({
        titre,
        datePrevue:
          formulaire.datePrevue.length === 16
            ? `${formulaire.datePrevue}:00`
            : formulaire.datePrevue,
        stationId: Number(formulaire.stationId),
        responsableId: utilisateur.id,
        observationsGenerales:
          formulaire.observationsGenerales.trim() || undefined,
      });

      if (formulaire.technicienId) {
        await affecterAgentControle(nouvelleTournee.id, {
          agentControleId: Number(formulaire.technicienId),
        });
      }

      setDialogueCreationOuvert(false);
      setFormulaire(formulaireInitial);

      setSucces(
        formulaire.technicienId
          ? "La tournee a ete creee et affectee avec succes."
          : "La tournee preplanifiee a ete creee sans agent de controle.",
      );

      await chargerDonnees();
    } catch (erreurCreation) {
      console.error("Erreur creation tournee :", erreurCreation);

      if (axios.isAxiosError(erreurCreation)) {
        console.error("Statut HTTP :", erreurCreation.response?.status);
        console.error("Reponse backend :", erreurCreation.response?.data);

        const reponse = erreurCreation.response?.data;

        setErreur(
          typeof reponse === "string"
            ? reponse
            : (reponse?.message ??
                reponse?.erreur ??
                `Erreur HTTP ${erreurCreation.response?.status ?? "inconnue"}`),
        );
      } else {
        setErreur("Une erreur inattendue est survenue.");
      }
    } finally {
      setEnregistrement(false);
    }
  };

  const ouvrirAffectation = (tournee: Tournee) => {
    setTourneeAffectee(tournee);
    setTechnicienAffectationId(tournee.agentControleId?.toString() ?? "");
    setErreur(null);
    setSucces(null);
    setDialogueAffectationOuvert(true);
  };

  const fermerAffectation = () => {
    if (affectationEnCours) {
      return;
    }

    setDialogueAffectationOuvert(false);
    setTourneeAffectee(null);
    setTechnicienAffectationId("");
  };

  const confirmerAffectation = async () => {
    if (!tourneeAffectee || !technicienAffectationId) {
      setErreur("Selectionne un agent de controle.");
      return;
    }

    try {
      setAffectationEnCours(true);
      setErreur(null);
      setSucces(null);

      await affecterAgentControle(tourneeAffectee.id, {
        agentControleId: Number(technicienAffectationId),
      });

      setDialogueAffectationOuvert(false);
      setTourneeAffectee(null);
      setTechnicienAffectationId("");

      setSucces("L'agent de controle a ete affecte avec succes.");

      await chargerDonnees();
    } catch (erreurAffectation) {
      console.error(erreurAffectation);
      setErreur("Impossible d'affecter l'agent de controle a cette tournee.");
    } finally {
      setAffectationEnCours(false);
    }
  };

  const ouvrirDetailsTournee = async (tournee: Tournee) => {
    try {
      setTourneeOuverte(tournee);
      setPompesTournee([]);
      setControlesTournee([]);
      setPompeEnControle(null);
      setErreur(null);
      setSucces(null);
      setChargementPompes(true);
      setChargementControles(true);
      setDialogueDetailsOuvert(true);

      const [resultatPompes, resultatControles] =
        await Promise.allSettled([
          listerPompesParStation(tournee.stationId),
          obtenirControlesParTournee(tournee.id),
        ]);

      if (resultatPompes.status === "fulfilled") {
        setPompesTournee(resultatPompes.value);
      } else {
        console.error(resultatPompes.reason);
        setErreur("Impossible de charger les pompes de cette station.");
      }

      if (resultatControles.status === "fulfilled") {
        setControlesTournee(resultatControles.value);
      } else {
        console.error(resultatControles.reason);
        setErreur("Impossible de charger les controles de cette tournee.");
      }
    } finally {
      setChargementPompes(false);
      setChargementControles(false);
    }
  };

  const fermerDetailsTournee = () => {
    if (demarrageEnCours || terminaisonEnCours) {
      return;
    }

    setDialogueDetailsOuvert(false);
    setTourneeOuverte(null);
    setPompesTournee([]);
    setControlesTournee([]);
    setPompeEnControle(null);
  };

  const demarrerTournee = async () => {
    if (!tourneeOuverte) {
      return;
    }

    try {
      setDemarrageEnCours(true);
      setErreur(null);
      setSucces(null);

      const tourneeModifiee = await modifierStatutTournee(tourneeOuverte.id, {
        statut: "EN_COURS",
        observationsGenerales:
          tourneeOuverte.observationsGenerales ?? undefined,
      });

      setTourneeOuverte(tourneeModifiee);

      setSucces("La tournee a ete demarree avec succes.");

      await chargerDonnees();
    } catch (erreurDemarrage) {
      console.error(erreurDemarrage);

      setErreur("Impossible de demarrer cette tournee.");
    } finally {
      setDemarrageEnCours(false);
    }
  };

  const terminerTournee = async () => {
    if (!tourneeOuverte || !toutesLesPompesControlees) {
      return;
    }

    try {
      setTerminaisonEnCours(true);
      setErreur(null);
      setSucces(null);

      const tourneeModifiee = await modifierStatutTournee(
        tourneeOuverte.id,
        {
          statut: "TERMINEE",
          observationsGenerales:
            tourneeOuverte.observationsGenerales ?? undefined,
        },
      );

      setTourneeOuverte(tourneeModifiee);
      setPompeEnControle(null);
      setSucces("La tournee a ete terminee avec succes.");

      await chargerDonnees();
    } catch (erreurTerminaison) {
      console.error(erreurTerminaison);

      if (axios.isAxiosError(erreurTerminaison)) {
        const reponse = erreurTerminaison.response?.data;

        setErreur(
          typeof reponse === "string"
            ? reponse
            : (reponse?.message ??
                reponse?.erreur ??
                "Impossible de terminer cette tournee."),
        );
      } else {
        setErreur("Impossible de terminer cette tournee.");
      }
    } finally {
      setTerminaisonEnCours(false);
    }
  };

  const telechargerRapport = async (tourneeId?: number) => {
    const idTournee = tourneeId ?? tourneeOuverte?.id;

    if (idTournee == null) {
      setErreur("Aucune tournee n'est ouverte.");
      return;
    }

    try {
      setTelechargementPdf(true);
      setErreur(null);

      await telechargerRapportTourneePdf(idTournee);
      setSucces("Le rapport PDF de la tournee a ete telecharge.");
    } catch (cause) {
      console.error("Erreur de telechargement du rapport :", cause);
      setErreur("Impossible de telecharger le rapport PDF.");
    } finally {
      setTelechargementPdf(false);
    }
  };

  return (
    <Box sx={{ p: 2.5 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          mb: 2.5,
          justifyContent: "space-between",
          alignItems: {
            xs: "stretch",
            md: "center",
          },
        }}
      >
        <Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <RouteIcon color="primary" />

            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {estAgentControle
                ? "Mes tournees affectees"
                : "Gestion des tournees"}
            </Typography>
          </Stack>

          <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: 13 }}>
            {estAgentControle
              ? "Consultez les tournees qui vous sont affectees"
              : "Planification, creation et affectation des agents de controle"}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void chargerDonnees()}
            disabled={chargement}
          >
            Actualiser
          </Button>

          {!estAgentControle && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={ouvrirCreation}
            >
              Nouvelle tournee
            </Button>
          )}
        </Stack>
      </Stack>

      {erreur && (
        <Alert severity="error" onClose={() => setErreur(null)} sx={{ mb: 2 }}>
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

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <TextField
          fullWidth
          size="small"
          value={recherche}
          onChange={(evenement) => setRecherche(evenement.target.value)}
          placeholder="Rechercher une tournée..."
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
      </Stack>

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ borderRadius: 2.5 }}
      >
        {chargement ? (
          <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tournée</TableCell>
                <TableCell>Station</TableCell>
                <TableCell>Agent de contrôle</TableCell>
                <TableCell>Date prévue</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Responsable</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {tourneesFiltrees.map((tournee) => (
                <TableRow key={tournee.id} hover>
                  <TableCell>
                    <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
                      {tournee.titre}
                    </Typography>
                    {tournee.observationsGenerales && (
                      <Typography
                        color="text.secondary"
                        sx={{ mt: 0.3, maxWidth: 300, fontSize: 11 }}
                      >
                        {tournee.observationsGenerales}
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell>{tournee.nomStation}</TableCell>

                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: tournee.agentControleId == null ? 700 : 400,
                        color:
                          tournee.agentControleId == null
                            ? "warning.main"
                            : "text.primary",
                      }}
                    >
                      {obtenirNomTechnicien(tournee)}
                    </Typography>
                  </TableCell>

                  <TableCell>{formaterDate(tournee.datePrevue)}</TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={libellesStatut[tournee.statut]}
                      color={couleursStatut[tournee.statut]}
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>

                  <TableCell>
                    {tournee.prenomResponsable} {tournee.nomResponsable}
                  </TableCell>

                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ justifyContent: "flex-end" }}
                    >
                      {!estAgentControle &&
                        tournee.agentControleId == null &&
                        tournee.statut === "PLANIFIEE" && (
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<AssignmentIndIcon />}
                            onClick={() => ouvrirAffectation(tournee)}
                          >
                            Affecter
                          </Button>
                        )}

                      {!estAgentControle &&
                        tournee.statut === "TERMINEE" && (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<DownloadIcon />}
                            onClick={() =>
                              void telechargerRapport(tournee.id)
                            }
                            disabled={telechargementPdf}
                          >
                            Telecharger le rapport
                          </Button>
                        )}

                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<VisibilityIcon />}
                        onClick={() => void ouvrirDetailsTournee(tournee)}
                      >
                        Consulter
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}

              {tourneesFiltrees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 7 }}>
                    {estAgentControle
                      ? "Aucune tournée affectée"
                      : "Aucune tournée trouvée"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      <Dialog
        open={!estAgentControle && dialogueCreationOuvert}
        onClose={fermerCreation}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Creer une nouvelle tournee</DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Titre"
              value={formulaire.titre}
              onChange={(evenement) =>
                modifierChamp("titre", evenement.target.value)
              }
              required
              fullWidth
            />

            <TextField
              select
              label="Station"
              value={formulaire.stationId}
              onChange={(evenement) =>
                modifierChamp("stationId", evenement.target.value)
              }
              required
              fullWidth
            >
              {stations.map((station) => (
                <MenuItem key={station.id} value={station.id.toString()}>
                  {station.nomStation} - {station.localisation}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Date et heure prevues"
              type="datetime-local"
              value={formulaire.datePrevue}
              onChange={(evenement) =>
                modifierChamp("datePrevue", evenement.target.value)
              }
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              required
              fullWidth
            />

            <TextField
              label="Observations"
              value={formulaire.observationsGenerales}
              onChange={(evenement) =>
                modifierChamp("observationsGenerales", evenement.target.value)
              }
              multiline
              minRows={3}
              fullWidth
            />

            <TextField
              select
              label="Agent de controle facultatif"
              value={formulaire.technicienId}
              onChange={(evenement) =>
                modifierChamp("technicienId", evenement.target.value)
              }
              fullWidth
            >
              <MenuItem value="">
                Non affecte - preplanifier seulement
              </MenuItem>

              {techniciens.map((technicien) => (
                <MenuItem key={technicien.id} value={technicien.id.toString()}>
                  {technicien.prenom} {technicien.nom}
                </MenuItem>
              ))}
            </TextField>

            <Alert severity="info">
              Sans agent de controle, la tournee sera preplanifiee. Tu pourras
              l'affecter plus tard depuis sa carte.
            </Alert>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={fermerCreation} disabled={enregistrement}>
            Annuler
          </Button>

          <Button
            variant="contained"
            onClick={() => void enregistrerTournee()}
            disabled={enregistrement}
            startIcon={
              enregistrement ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <AddIcon />
              )
            }
          >
            {enregistrement ? "Creation..." : "Creer"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={!estAgentControle && dialogueAffectationOuvert}
        onClose={fermerAffectation}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Affecter un agent de controle</DialogTitle>

        <DialogContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Tournee : {tourneeAffectee?.titre}
          </Typography>

          <TextField
            select
            label="Agent de controle"
            value={technicienAffectationId}
            onChange={(evenement) =>
              setTechnicienAffectationId(evenement.target.value)
            }
            required
            fullWidth
          >
            {techniciens.map((technicien) => (
              <MenuItem key={technicien.id} value={technicien.id.toString()}>
                {technicien.prenom} {technicien.nom}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={fermerAffectation} disabled={affectationEnCours}>
            Annuler
          </Button>

          <Button
            variant="contained"
            onClick={() => void confirmerAffectation()}
            disabled={affectationEnCours || !technicienAffectationId}
            startIcon={
              affectationEnCours ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <AssignmentIndIcon />
              )
            }
          >
            {affectationEnCours ? "Affectation..." : "Affecter"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={dialogueDetailsOuvert}
        onClose={fermerDetailsTournee}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Details de la tournee</DialogTitle>

        <DialogContent>
          {tourneeOuverte && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {tourneeOuverte.titre}
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ mt: 1, alignItems: "center" }}
                >
                  <Chip
                    size="small"
                    label={libellesStatut[tourneeOuverte.statut]}
                    color={couleursStatut[tourneeOuverte.statut]}
                  />

                  <Typography color="text.secondary">
                    {tourneeOuverte.nomStation}
                  </Typography>
                </Stack>
              </Box>

              <Card variant="outlined">
                <CardContent>
                  <Stack spacing={1}>
                    <Typography>
                      <strong>Date prevue :</strong>{" "}
                      {formaterDate(tourneeOuverte.datePrevue)}
                    </Typography>

                    <Typography>
                      <strong>Responsable :</strong>{" "}
                      {tourneeOuverte.prenomResponsable}{" "}
                      {tourneeOuverte.nomResponsable}
                    </Typography>

                    <Typography>
                      <strong>Agent de controle :</strong>{" "}
                      {obtenirNomTechnicien(tourneeOuverte)}
                    </Typography>

                    {tourneeOuverte.observationsGenerales && (
                      <Typography>
                        <strong>Observations :</strong>{" "}
                        {tourneeOuverte.observationsGenerales}
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
              </Card>

              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ mb: 1.5, alignItems: "center" }}
                >
                  <WaterIcon color="primary" />

                  <Typography sx={{ fontWeight: 800 }}>
                    Pompes de la station
                  </Typography>

                  {!chargementPompes && (
                    <Chip size="small" label={pompesTournee.length} />
                  )}
                </Stack>

                {tourneeOuverte.statut === "EN_COURS" &&
                  !chargementPompes &&
                  !chargementControles &&
                  pompesTournee.length > 0 && (
                    <Alert
                      severity={toutesLesPompesControlees ? "success" : "info"}
                      icon={
                        toutesLesPompesControlees ? (
                          <CheckCircleIcon />
                        ) : (
                          <FactCheckIcon />
                        )
                      }
                      sx={{ mb: 1.5 }}
                    >
                      {nombrePompesControlees}/{pompesTournee.length} pompe
                      {pompesTournee.length > 1 ? "s" : ""} controlee
                      {nombrePompesControlees > 1 ? "s" : ""}
                      {toutesLesPompesControlees
                        ? " - La tournee peut maintenant etre terminee."
                        : ""}
                    </Alert>
                  )}

                {chargementPompes ? (
                  <Stack sx={{ py: 4, alignItems: "center" }}>
                    <CircularProgress size={30} />
                  </Stack>
                ) : pompesTournee.length === 0 ? (
                  <Alert severity="info">
                    Cette station ne possede aucune pompe.
                  </Alert>
                ) : (
                  <Stack spacing={1.5}>
                    {pompesTournee.map((pompe) => {
                      const controleExistant = controlesTournee.find(
                        (controle) => controle.pompeId === pompe.id,
                      );
                      const estEnCoursDeControle =
                        pompeEnControle?.id === pompe.id;

                      return (
                        <Card key={pompe.id} variant="outlined">
                          <CardContent>
                            <Stack
                              direction={{ xs: "column", sm: "row" }}
                              spacing={1}
                              sx={{
                                justifyContent: "space-between",
                                alignItems: {
                                  xs: "flex-start",
                                  sm: "center",
                                },
                              }}
                            >
                              <Box>
                                <Typography sx={{ fontWeight: 800 }}>
                                  {pompe.numeroPompe} - {pompe.nomPompe}
                                </Typography>
                                <Typography
                                  color="text.secondary"
                                  sx={{ mt: 0.5, fontSize: 13 }}
                                >
                                  {pompe.marque} {pompe.modele}
                                </Typography>
                                <Typography
                                  color="text.secondary"
                                  sx={{ mt: 0.3, fontSize: 13 }}
                                >
                                  Debit nominal : {pompe.debitNominal ?? 'Non renseigne'} m³/h
                                </Typography>
                              </Box>

                              <Stack
                                direction="row"
                                spacing={1}
                                sx={{ alignItems: "center" }}
                              >
                                {controleExistant ? (
                                  <Chip
                                    size="small"
                                    icon={<CheckCircleIcon />}
                                    label="Controlee"
                                    color="success"
                                  />
                                ) : (
                                  <>
                                    <Chip
                                      size="small"
                                      label={pompe.etatPompe}
                                      color={
                                        pompe.etatPompe === "FONCTIONNELLE"
                                          ? "success"
                                          : pompe.etatPompe ===
                                              "EN_MAINTENANCE"
                                            ? "warning"
                                            : "error"
                                      }
                                    />

                                    {estAgentControle &&
                                      tourneeOuverte.statut === "EN_COURS" && (
                                      <Button
                                        size="small"
                                        variant="contained"
                                        startIcon={<FactCheckIcon />}
                                        onClick={() =>
                                          setPompeEnControle(
                                            estEnCoursDeControle ? null : pompe,
                                          )
                                        }
                                        disabled={chargementControles}
                                      >
                                        {estEnCoursDeControle
                                          ? "Masquer"
                                          : "Controler"}
                                      </Button>
                                    )}
                                  </>
                                )}
                              </Stack>
                            </Stack>

                            {controleExistant && (
                              <Alert severity="success" sx={{ mt: 2 }}>
                                Controle enregistre le{" "}
                                {formaterDate(controleExistant.dateControle)}
                                {controleExistant.anomalieObservee
                                  ? ` - Anomalie ${
                                      controleExistant.graviteAnomalie ?? ""
                                    }`
                                  : " - Aucune anomalie observee"}
                              </Alert>
                            )}

                            {estEnCoursDeControle &&
                              !controleExistant &&
                              tourneeOuverte.statut === "EN_COURS" && (
                                <ControlePompeForm
                                  tourneeId={tourneeOuverte.id}
                                  pompeId={pompe.id}
                                  numeroPompe={pompe.numeroPompe}
                                  nomPompe={pompe.nomPompe}
                                  onControleCree={(nouveauControle) => {
                                    setControlesTournee((anciensControles) => [
                                      ...anciensControles,
                                      nouveauControle,
                                    ]);
                                    setPompeEnControle(null);
                                    setSucces(
                                     `Le controle de la pompe ${pompe.numeroPompe} a ete enregistre.`,
                                    );
                                  }}
                                  onAnnuler={() => setPompeEnControle(null)}
                                />
                              )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={fermerDetailsTournee}
            disabled={
              demarrageEnCours || terminaisonEnCours || telechargementPdf
            }
          >
            Fermer
          </Button>

          {tourneeOuverte?.statut === "TERMINEE" && (
            <Button
              variant="outlined"
              startIcon={
                telechargementPdf ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <DownloadIcon />
                )
              }
              onClick={() => void telechargerRapport()}
              disabled={telechargementPdf}
            >
              {telechargementPdf
                ? "Telechargement..."
                : "Telecharger le rapport PDF"}
            </Button>
          )}

          {estAgentControle &&
            tourneeOuverte?.statut === "AFFECTEE" && (
            <Button
              variant="contained"
              startIcon={
                demarrageEnCours ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <PlayArrowIcon />
                )
              }
              onClick={() => void demarrerTournee()}
              disabled={demarrageEnCours}
            >
              {demarrageEnCours ? "Demarrage..." : "Demarrer la tournee"}
            </Button>
          )}

          {estAgentControle &&
            tourneeOuverte?.statut === "EN_COURS" && (
            <Button
              variant="contained"
              color="success"
              startIcon={
                terminaisonEnCours ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <CheckCircleIcon />
                )
              }
              onClick={() => void terminerTournee()}
              disabled={
                terminaisonEnCours ||
                chargementPompes ||
                chargementControles ||
                !toutesLesPompesControlees
              }
            >
              {terminaisonEnCours
                ? "Terminaison..."
                : toutesLesPompesControlees
                  ? "Terminer la tournee"
                  : `${nombrePompesControlees}/${pompesTournee.length} pompes controlees`}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
