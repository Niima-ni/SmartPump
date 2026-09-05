package ma.smartpump.intervention.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;
import ma.smartpump.anomalie.entity.Anomalie;
import ma.smartpump.anomalie.entity.StatutAnomalie;
import ma.smartpump.anomalie.repository.AnomalieRepository;
import ma.smartpump.intervention.dto.InterventionCreationRequest;
import ma.smartpump.intervention.dto.InterventionResponse;
import ma.smartpump.intervention.dto.InterventionStatutRequest;
import ma.smartpump.intervention.entity.Intervention;
import ma.smartpump.intervention.entity.StatutIntervention;
import ma.smartpump.intervention.mapper.InterventionMapper;
import ma.smartpump.intervention.repository.InterventionRepository;
import ma.smartpump.notification.entity.TypeNotification;
import ma.smartpump.notification.service.NotificationService;
import ma.smartpump.pompe.entity.EtatPompe;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.pompe.repository.PompeRepository;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;

import java.time.LocalDateTime;
import java.util.List;

@ApplicationScoped
public class InterventionService {

    @Inject
    private InterventionRepository interventionRepository;

    @Inject
    private PompeRepository pompeRepository;

    @Inject
    private UtilisateurRepository utilisateurRepository;

    @Inject
    private InterventionMapper interventionMapper;

    @Inject
    private NotificationService notificationService;

    @Inject
    private AnomalieRepository anomalieRepository;

    @Transactional
    public InterventionResponse creer(
        InterventionCreationRequest request
    ) {
        validerCreation(request);

        Pompe pompe = pompeRepository
            .trouverParId(request.getPompeId())
            .orElseThrow(() ->
                new NotFoundException(
                    "Pompe introuvable avec l'identifiant : "
                        + request.getPompeId()
                )
            );

        if (pompe.getEtatPompe() == EtatPompe.REMPLACEE) {
            throw new BadRequestException(
                "Une pompe remplacee ne peut pas recevoir une intervention"
            );
        }

        Utilisateur technicien = utilisateurRepository
            .rechercherParId(request.getTechnicienId())
            .orElseThrow(() ->
                new NotFoundException(
                    "Technicien introuvable avec l'identifiant : "
                        + request.getTechnicienId()
                )
            );

        if (technicien.getTypeUtilisateur()
            != TypeUtilisateur.TECHNICIEN) {
            throw new BadRequestException(
                "L'utilisateur sélectionné n'est pas un technicien"
            );
        }

        if (!technicien.isActif()) {
            throw new BadRequestException(
                "Le technicien sélectionné est inactif"
            );
        }

        Utilisateur createur = utilisateurRepository
            .rechercherParId(request.getCreateurId())
            .orElseThrow(() ->
                new NotFoundException(
                    "Créateur introuvable avec l'identifiant : "
                        + request.getCreateurId()
                )
            );

        if (createur.getTypeUtilisateur()
            != TypeUtilisateur.RESPONSABLE_MAINTENANCE) {
            throw new BadRequestException(
                "Seul un responsable de maintenance "
                    + "peut affecter une intervention"
            );
        }

        if (!createur.isActif()) {
            throw new BadRequestException(
                "Le responsable de maintenance est inactif"
            );
        }

        Anomalie anomalie = null;

        if (request.getAnomalieId() != null) {
            anomalie = anomalieRepository
                .trouverParId(request.getAnomalieId())
                .orElseThrow(
                    () -> new NotFoundException(
                        "Anomalie introuvable avec l'identifiant : "
                            + request.getAnomalieId()
                    )
                );

            if (anomalie.getStatut() == StatutAnomalie.TRAITEE) {
                throw new BadRequestException(
                    "Cette anomalie est deja traitee"
                );
            }

            if (
                anomalie.getIntervention() != null
            ) {
                throw new BadRequestException(
                    "Une intervention est deja liee "
                        + "a cette anomalie"
                );
            }

            if (
                anomalie.getPompe() == null
                    || !anomalie.getPompe().getId()
                        .equals(pompe.getId())
            ) {
                throw new BadRequestException(
                    "L'anomalie ne concerne pas "
                        + "la pompe selectionnee"
                );
            }
        }

        Intervention intervention = new Intervention();

        intervention.setTitre(request.getTitre().trim());
        intervention.setDescription(
            request.getDescription().trim()
        );
        intervention.setDatePrevue(request.getDatePrevue());
        intervention.setStatut(StatutIntervention.PLANIFIEE);
        intervention.setPompe(pompe);
        intervention.setTechnicien(technicien);
        intervention.setCreateur(createur);

        interventionRepository.enregistrer(intervention);

        if (anomalie != null) {
            anomalie.setIntervention(intervention);
            anomalie.setStatut(
                StatutAnomalie.EN_COURS_DE_TRAITEMENT
            );

            anomalieRepository.modifier(anomalie);
        }

        notificationService.creerSiAbsente(
            technicien.getId(),
            TypeNotification.INTERVENTION_AFFECTEE,
            "Nouvelle intervention affectee",
            "L'intervention "
                + intervention.getTitre()
                + " vous a ete affectee.",
            "INTERVENTION-"
                + intervention.getId()
                + "-AFFECTATION-"
                + technicien.getId(),
            "INTERVENTION",
            intervention.getId()
        );

        return interventionMapper.versResponse(intervention);
    }

    public List<InterventionResponse> trouverToutes() {
        return interventionRepository
            .trouverToutes()
            .stream()
            .map(interventionMapper::versResponse)
            .toList();
    }

    public InterventionResponse trouverParId(Long id) {
        return interventionMapper.versResponse(
            obtenirIntervention(id)
        );
    }

    public List<InterventionResponse> trouverParTechnicien(
        Long technicienId
    ) {
        utilisateurRepository
            .rechercherParId(technicienId)
            .orElseThrow(() ->
                new NotFoundException(
                    "Technicien introuvable avec l'identifiant : "
                        + technicienId
                )
            );

        return interventionRepository
            .trouverParTechnicien(technicienId)
            .stream()
            .map(interventionMapper::versResponse)
            .toList();
    }

    public List<InterventionResponse> trouverParPompe(
        Long pompeId
    ) {
        pompeRepository
            .trouverParId(pompeId)
            .orElseThrow(() ->
                new NotFoundException(
                    "Pompe introuvable avec l'identifiant : "
                        + pompeId
                )
            );

        return interventionRepository
            .trouverParPompe(pompeId)
            .stream()
            .map(interventionMapper::versResponse)
            .toList();
    }

    @Transactional
    public InterventionResponse modifierStatut(
        Long id,
        InterventionStatutRequest request
    ) {
        if (request == null || request.getStatut() == null) {
            throw new BadRequestException(
                "Le nouveau statut est obligatoire"
            );
        }

        Intervention intervention = obtenirIntervention(id);
        StatutIntervention nouveauStatut = request.getStatut();

        if (nouveauStatut == StatutIntervention.EN_COURS) {
            if (intervention.getDateDebut() == null) {
                intervention.setDateDebut(LocalDateTime.now());
            }

            if (intervention.getPompe().getEtatPompe()
                == EtatPompe.REMPLACEE) {
                throw new BadRequestException(
                    "Une pompe remplacee ne peut pas etre mise en maintenance"
                );
            }

            intervention.getPompe().setEtatPompe(
                EtatPompe.EN_MAINTENANCE
            );
        }

        if (nouveauStatut == StatutIntervention.TERMINEE) {
            if (intervention.getStatut()
                != StatutIntervention.EN_COURS) {
                throw new BadRequestException(
                    "Seule une intervention en cours "
                        + "peut être terminée"
                );
            }

            validerRapport(request);

            if (intervention.getDateDebut() == null) {
                intervention.setDateDebut(LocalDateTime.now());
            }

            intervention.setDateFin(LocalDateTime.now());

            intervention.setCompteRendu(
                request.getCompteRendu().trim()
            );

            intervention.setDiagnostic(
                request.getDiagnostic().trim()
            );

            intervention.setTravauxRealises(
                request.getTravauxRealises().trim()
            );

            intervention.setEtatFinalPompe(
                request.getEtatFinalPompe().trim()
            );

            intervention.setOutilsUtilises(
                nettoyerTexte(request.getOutilsUtilises())
            );

            intervention.setPiecesRemplacees(
                nettoyerTexte(request.getPiecesRemplacees())
            );

            intervention.setMesuresAvant(
                nettoyerTexte(request.getMesuresAvant())
            );

            intervention.setMesuresApres(
                nettoyerTexte(request.getMesuresApres())
            );

            intervention.setAnomaliesObservees(
                nettoyerTexte(request.getAnomaliesObservees())
            );

            intervention.setRecommandations(
                nettoyerTexte(request.getRecommandations())
            );

            EtatPompe etatFinal = convertirEtatFinalPompe(
                request.getEtatFinalPompe()
            );

            intervention.setEtatFinalPompe(
                etatFinal.name()
            );

            intervention.getPompe().setEtatPompe(
                etatFinal
            );

            anomalieRepository
                .trouverParInterventionId(intervention.getId())
                .ifPresent(anomalie -> {
                    anomalie.setStatut(
                        StatutAnomalie.TRAITEE
                    );

                    anomalieRepository.modifier(anomalie);
                });
        } else {
            intervention.setDateFin(null);

            if (request.getCompteRendu() != null) {
                intervention.setCompteRendu(
                    request.getCompteRendu().trim()
                );
            }
        }

        intervention.setStatut(nouveauStatut);

        if (nouveauStatut == StatutIntervention.TERMINEE) {
            notificationService.creerSiAbsente(
                intervention.getCreateur().getId(),
                TypeNotification.INTERVENTION_TERMINEE,
                "Intervention terminee",
                "L'intervention "
                    + intervention.getTitre()
                    + " a ete terminee par le technicien.",
                "INTERVENTION-"
                    + intervention.getId()
                    + "-TERMINEE-"
                    + intervention.getCreateur().getId(),
                "INTERVENTION",
                intervention.getId()
            );
        }

        return interventionMapper.versResponse(intervention);
    }

    @Transactional
public void supprimer(Long id) {
    Intervention intervention = obtenirIntervention(id);

    if (
        intervention.getStatut()
            == StatutIntervention.EN_COURS
    ) {
        throw new BadRequestException(
            "Une intervention en cours ne peut pas être supprimée"
        );
    }

    if (
        intervention.getStatut()
            == StatutIntervention.TERMINEE
    ) {
        throw new BadRequestException(
            "Une intervention terminée doit être conservée dans l'historique"
        );
    }

    anomalieRepository
        .trouverParInterventionId(intervention.getId())
        .ifPresent(anomalie -> {
            anomalie.setIntervention(null);
            anomalie.setStatut(
                StatutAnomalie.NOUVELLE
            );

            anomalieRepository.modifier(anomalie);
        });

    notificationService.supprimerParReference(
        "INTERVENTION",
        intervention.getId()
    );

    interventionRepository.supprimer(intervention);
}

    private Intervention obtenirIntervention(Long id) {
        if (id == null) {
            throw new BadRequestException(
                "L'identifiant de l'intervention est obligatoire"
            );
        }

        return interventionRepository
            .trouverParId(id)
            .orElseThrow(() ->
                new NotFoundException(
                    "Intervention introuvable avec l'identifiant : "
                        + id
                )
            );
    }

    private void validerRapport(
        InterventionStatutRequest request
    ) {
        if (request.getCompteRendu() == null
            || request.getCompteRendu().isBlank()) {
            throw new BadRequestException(
                "Le compte rendu est obligatoire"
            );
        }

        if (request.getDiagnostic() == null
            || request.getDiagnostic().isBlank()) {
            throw new BadRequestException(
                "Le diagnostic est obligatoire"
            );
        }

        if (request.getTravauxRealises() == null
            || request.getTravauxRealises().isBlank()) {
            throw new BadRequestException(
                "Les travaux réalisés sont obligatoires"
            );
        }

        if (request.getEtatFinalPompe() == null
            || request.getEtatFinalPompe().isBlank()) {
            throw new BadRequestException(
                "L'état final de la pompe est obligatoire"
            );
        }
    }

    private String nettoyerTexte(String texte) {
        if (texte == null || texte.isBlank()) {
            return null;
        }

        return texte.trim();
    }

    private void validerCreation(
        InterventionCreationRequest request
    ) {
        if (request == null) {
            throw new BadRequestException(
                "Les données de l'intervention sont obligatoires"
            );
        }

        if (request.getTitre() == null
            || request.getTitre().isBlank()) {
            throw new BadRequestException(
                "Le titre est obligatoire"
            );
        }

        if (request.getDescription() == null
            || request.getDescription().isBlank()) {
            throw new BadRequestException(
                "La description est obligatoire"
            );
        }

        if (request.getDatePrevue() == null) {
            throw new BadRequestException(
                "La date prévue est obligatoire"
            );
        }

        if (request.getDatePrevue()
            .isBefore(LocalDateTime.now())) {
            throw new BadRequestException(
                "La date prévue doit être dans le futur"
            );
        }

        if (request.getPompeId() == null) {
            throw new BadRequestException(
                "La pompe est obligatoire"
            );
        }

        if (request.getTechnicienId() == null) {
            throw new BadRequestException(
                "Le technicien est obligatoire"
            );
        }

        if (request.getCreateurId() == null) {
            throw new BadRequestException(
                "Le créateur est obligatoire"
            );
        }
    }

    private EtatPompe convertirEtatFinalPompe(
        String etatFinal
    ) {
        if (etatFinal == null || etatFinal.isBlank()) {
            throw new BadRequestException(
                "L'etat final de la pompe est obligatoire"
            );
        }

        String valeur = etatFinal
            .trim()
            .toUpperCase()
            .replace(' ', '_')
            .replace('À', 'A');

        try {
            EtatPompe etat = EtatPompe.valueOf(valeur);

            if (etat == EtatPompe.REMPLACEE) {
                throw new BadRequestException(
                    "Le technicien ne peut pas declarer "
                        + "une pompe comme remplacee"
                );
            }

            return etat;
        } catch (IllegalArgumentException exception) {
            throw new BadRequestException(
                "Etat final de la pompe invalide : "
                    + etatFinal
            );
        }
    }
}