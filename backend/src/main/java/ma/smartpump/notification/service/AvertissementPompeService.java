package ma.smartpump.notification.service;

import jakarta.ejb.Schedule;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.notification.entity.TypeNotification;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.pompe.repository.PompeRepository;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;

import java.util.List;

@Singleton
@Startup
public class AvertissementPompeService {

    @Inject
    private PompeRepository pompeRepository;

    @Inject
    private UtilisateurRepository utilisateurRepository;

    @Inject
    private NotificationService notificationService;

    /*
     * Verification automatique toutes les heures.
     */
    @Schedule(
        hour = "*",
        minute = "0",
        second = "0",
        persistent = false
    )
    public void verifierAutomatiquement() {
        verifierToutesLesPompes();
    }

    @Transactional
    public int verifierToutesLesPompes() {
        List<Pompe> pompes =
            pompeRepository.trouverToutes();

        List<Utilisateur> responsables =
            utilisateurRepository.rechercherActifsParType(
                TypeUtilisateur.RESPONSABLE_MAINTENANCE
            );

        int nombreCree = 0;

        for (Pompe pompe : pompes) {
            nombreCree += verifierPompe(
                pompe,
                responsables
            );
        }

        return nombreCree;
    }

    private int verifierPompe(
        Pompe pompe,
        List<Utilisateur> responsables
    ) {
        Double heures =
            pompe.getHeuresFonctionnementActuelles();

        Double seuil =
            pompe.getSeuilPreventifHeures();

        if (
            heures == null
                || seuil == null
                || seuil <= 0
        ) {
            return 0;
        }

        double pourcentage = (heures / seuil) * 100.0;

        TypeNotification type;
        String titre;
        String niveau;

        if (pourcentage >= 100.0) {
            type = TypeNotification.POMPE_SEUIL_ATTEINT;
            titre = "Seuil de maintenance atteint";
            niveau = "ATTEINT";
        } else if (pourcentage >= 95.0) {
            type = TypeNotification.POMPE_SEUIL_CRITIQUE;
            titre = "Seuil de maintenance critique";
            niveau = "CRITIQUE";
        } else if (pourcentage >= 80.0) {
            type = TypeNotification.POMPE_SEUIL_APPROCHE;
            titre = "Maintenance de pompe proche";
            niveau = "APPROCHE";
        } else {
            return 0;
        }

        String message =
            "La pompe "
                + pompe.getNumeroPompe()
                + " a atteint "
                + String.format("%.1f", pourcentage)
                + " % de son seuil preventif ("
                + heures
                + " h sur "
                + seuil
                + " h).";

        int nombreCree = 0;

        for (Utilisateur responsable : responsables) {
            String cleUnique =
                "POMPE-"
                    + pompe.getId()
                    + "-"
                    + niveau
                    + "-UTILISATEUR-"
                    + responsable.getId();

            if (
                notificationService.creerSiAbsente(
                    responsable.getId(),
                    type,
                    titre,
                    message,
                    cleUnique,
                    "POMPE",
                    pompe.getId()
                ) != null
            ) {
                nombreCree++;
            }
        }

        return nombreCree;
    }
}