package ma.smartpump.notification.service;

import jakarta.ejb.Schedule;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.intervention.entity.Intervention;
import ma.smartpump.intervention.repository.InterventionRepository;
import ma.smartpump.notification.entity.TypeNotification;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.tournee.repository.TourneeRepository;
import ma.smartpump.utilisateur.entity.Utilisateur;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Singleton
@Startup
public class AvertissementDateService {

    private static final DateTimeFormatter FORMAT_DATE =
        DateTimeFormatter.ofPattern("dd/MM/yyyy a HH:mm");

    @Inject
    private InterventionRepository interventionRepository;

    @Inject
    private TourneeRepository tourneeRepository;

    @Inject
    private NotificationService notificationService;

    /*
     * Verification automatique toutes les 15 minutes.
     */
    @Schedule(
        hour = "*",
        minute = "*/15",
        second = "0",
        persistent = false
    )
    public void verifierAutomatiquement() {
        verifierToutesLesDates();
    }

    @Transactional
    public int verifierToutesLesDates() {
        LocalDateTime maintenant = LocalDateTime.now();
        LocalDateTime limiteProche =
            maintenant.plusHours(24);

        int nombreCree = 0;

        for (
            Intervention intervention
                : interventionRepository.trouverToutes()
        ) {
            nombreCree += verifierIntervention(
                intervention,
                maintenant,
                limiteProche
            );
        }

        for (
            Tournee tournee
                : tourneeRepository.trouverToutes()
        ) {
            nombreCree += verifierTournee(
                tournee,
                maintenant,
                limiteProche
            );
        }

        return nombreCree;
    }

    private int verifierIntervention(
        Intervention intervention,
        LocalDateTime maintenant,
        LocalDateTime limiteProche
    ) {
        if (
            intervention.getDatePrevue() == null
                || statutCloture(
                    intervention.getStatut().name()
                )
                || "EN_COURS".equals(
                    intervention.getStatut().name()
                )
        ) {
            return 0;
        }

        LocalDateTime datePrevue =
            intervention.getDatePrevue();

        if (datePrevue.isBefore(maintenant)) {
            return creerInterventionEnRetard(
                intervention
            );
        }

        if (!datePrevue.isAfter(limiteProche)) {
            return creerInterventionProche(
                intervention
            );
        }

        return 0;
    }

    private int creerInterventionProche(
        Intervention intervention
    ) {
        Utilisateur technicien =
            intervention.getTechnicien();

        if (technicien == null || !technicien.isActif()) {
            return 0;
        }

        String message =
            "L'intervention "
                + intervention.getTitre()
                + " est prevue le "
                + intervention.getDatePrevue()
                    .format(FORMAT_DATE)
                + ".";

        return creerPourUtilisateur(
            technicien,
            TypeNotification.INTERVENTION_PROCHE,
            "Intervention proche",
            message,
            "INTERVENTION-"
                + intervention.getId()
                + "-PROCHE-"
                + technicien.getId(),
            "INTERVENTION",
            intervention.getId()
        );
    }

    private int creerInterventionEnRetard(
        Intervention intervention
    ) {
        String message =
            "L'intervention "
                + intervention.getTitre()
                + " etait prevue le "
                + intervention.getDatePrevue()
                    .format(FORMAT_DATE)
                + " et n'a pas encore commence.";

        int nombreCree = 0;

        nombreCree += creerPourUtilisateur(
            intervention.getTechnicien(),
            TypeNotification.INTERVENTION_EN_RETARD,
            "Intervention en retard",
            message,
            "INTERVENTION-"
                + intervention.getId()
                + "-RETARD-"
                + intervention.getTechnicien().getId(),
            "INTERVENTION",
            intervention.getId()
        );

        if (
            intervention.getCreateur() != null
                && !intervention.getCreateur().getId()
                    .equals(
                        intervention.getTechnicien().getId()
                    )
        ) {
            nombreCree += creerPourUtilisateur(
                intervention.getCreateur(),
                TypeNotification.INTERVENTION_EN_RETARD,
                "Intervention en retard",
                message,
                "INTERVENTION-"
                    + intervention.getId()
                    + "-RETARD-"
                    + intervention.getCreateur().getId(),
                "INTERVENTION",
                intervention.getId()
            );
        }

        return nombreCree;
    }

    private int verifierTournee(
        Tournee tournee,
        LocalDateTime maintenant,
        LocalDateTime limiteProche
    ) {
        if (
            tournee.getDatePrevue() == null
                || statutCloture(
                    tournee.getStatut().name()
                )
                || "EN_COURS".equals(
                    tournee.getStatut().name()
                )
        ) {
            return 0;
        }

        LocalDateTime datePrevue = tournee.getDatePrevue();

        if (datePrevue.isBefore(maintenant)) {
            return creerTourneeEnRetard(tournee);
        }

        if (!datePrevue.isAfter(limiteProche)) {
            return creerTourneeProche(tournee);
        }

        return 0;
    }

    private int creerTourneeProche(Tournee tournee) {
    /*
     * Si la tournée n'est pas encore affectée,
     * le responsable reçoit un rappel spécifique.
     */
    if (tournee.getAgentControle() == null) {
        Utilisateur responsable =
            tournee.getResponsable();

        String message =
            "La tournee « "
                + tournee.getTitre()
                + " » concernant la station « "
                + tournee.getStation().getNomStation()
                + " », prevue le "
                + tournee.getDatePrevue()
                    .format(FORMAT_DATE)
                + ", n'est pas encore affectee "
                + "a un agent de controle.";

        return creerPourUtilisateur(
            responsable,
            TypeNotification.TOURNEE_PROCHE,
            "Tournee a affecter",
            message,
            "TOURNEE-"
                + tournee.getId()
                + "-PROCHE-"
                + responsable.getId(),
            "TOURNEE",
            tournee.getId()
        );
    }

    /*
     * Si la tournée est déjà affectée,
     * l'agent reçoit le rappel habituel.
     */
    Utilisateur agentControle =
        tournee.getAgentControle();

    String message =
        "La tournee « "
            + tournee.getTitre()
            + " » concernant la station « "
            + tournee.getStation().getNomStation()
            + " » est prevue le "
            + tournee.getDatePrevue()
                .format(FORMAT_DATE)
            + ".";

    return creerPourUtilisateur(
        agentControle,
        TypeNotification.TOURNEE_PROCHE,
        "Tournee proche",
        message,
        "TOURNEE-"
            + tournee.getId()
            + "-PROCHE-"
            + agentControle.getId(),
        "TOURNEE",
        tournee.getId()
    );
}

    private int creerTourneeEnRetard(Tournee tournee) {
        String message =
            "La tournee "
                + tournee.getTitre()
                + " etait prevue le "
                + tournee.getDatePrevue()
                    .format(FORMAT_DATE)
                + " et n'a pas encore commence.";

        int nombreCree = 0;

        nombreCree += creerPourUtilisateur(
            tournee.getResponsable(),
            TypeNotification.TOURNEE_EN_RETARD,
            "Tournee en retard",
            message,
            "TOURNEE-"
                + tournee.getId()
                + "-RETARD-"
                + tournee.getResponsable().getId(),
            "TOURNEE",
            tournee.getId()
        );

        if (
            tournee.getAgentControle() != null
                && !tournee.getAgentControle().getId()
                    .equals(
                        tournee.getResponsable().getId()
                    )
        ) {
            nombreCree += creerPourUtilisateur(
                tournee.getAgentControle(),
                TypeNotification.TOURNEE_EN_RETARD,
                "Tournee en retard",
                message,
                "TOURNEE-"
                    + tournee.getId()
                    + "-RETARD-"
                    + tournee.getAgentControle().getId(),
                "TOURNEE",
                tournee.getId()
            );
        }

        return nombreCree;
    }

    private int creerPourUtilisateur(
        Utilisateur utilisateur,
        TypeNotification type,
        String titre,
        String message,
        String cleUnique,
        String referenceType,
        Long referenceId
    ) {
        if (utilisateur == null || !utilisateur.isActif()) {
            return 0;
        }

        return notificationService.creerSiAbsente(
            utilisateur.getId(),
            type,
            titre,
            message,
            cleUnique,
            referenceType,
            referenceId
        ) == null ? 0 : 1;
    }

    private boolean statutCloture(String statut) {
        return "TERMINEE".equals(statut)
            || "ANNULEE".equals(statut);
    }
}