package ma.smartpump.anomalie.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;
import ma.smartpump.anomalie.dto.AnomalieResponse;
import ma.smartpump.anomalie.entity.Anomalie;
import ma.smartpump.anomalie.entity.GraviteAnomalie;
import ma.smartpump.anomalie.entity.StatutAnomalie;
import ma.smartpump.anomalie.entity.TypeDetectionAnomalie;
import ma.smartpump.anomalie.mapper.AnomalieMapper;
import ma.smartpump.anomalie.repository.AnomalieRepository;
import ma.smartpump.controle.entity.ControlePompe;
import ma.smartpump.notification.entity.TypeNotification;
import ma.smartpump.notification.service.NotificationService;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;

import java.util.List;

@ApplicationScoped
public class AnomalieService {

    private static final double COS_PHI_MINIMAL = 0.70;
    private static final double TEMPERATURE_MAXIMALE = 70.0;
    private static final double TOLERANCE_DEBIT_POURCENTAGE = 20.0;

    @Inject
    private AnomalieRepository anomalieRepository;

    @Inject
    private AnomalieMapper anomalieMapper;

    @Inject
    private NotificationService notificationService;

    @Inject
    private UtilisateurRepository utilisateurRepository;

    public List<AnomalieResponse> trouverToutes() {
        return anomalieRepository
            .trouverToutes()
            .stream()
            .map(anomalieMapper::versResponse)
            .toList();
    }

    public List<AnomalieResponse> trouverNonTraitees() {
        return anomalieRepository
            .trouverNonTraitees()
            .stream()
            .map(anomalieMapper::versResponse)
            .toList();
    }

    public AnomalieResponse trouverParId(Long id) {
        if (id == null) {
            throw new BadRequestException(
                "L'identifiant de l'anomalie est obligatoire"
            );
        }

        Anomalie anomalie = anomalieRepository
            .trouverParId(id)
            .orElseThrow(
                () -> new NotFoundException(
                    "Anomalie introuvable"
                )
            );

        return anomalieMapper.versResponse(anomalie);
    }

    @Transactional
    public AnomalieResponse changerStatut(
        Long id,
        StatutAnomalie nouveauStatut
    ) {
        if (nouveauStatut == null) {
            throw new BadRequestException(
                "Le nouveau statut est obligatoire"
            );
        }

        Anomalie anomalie = anomalieRepository
            .trouverParId(id)
            .orElseThrow(
                () -> new NotFoundException(
                    "Anomalie introuvable"
                )
            );

        anomalie.setStatut(nouveauStatut);

        return anomalieMapper.versResponse(
            anomalieRepository.modifier(anomalie)
        );
    }

    @Transactional
    public void analyserControle(
        ControlePompe controle
    ) {
        if (
            controle == null
                || controle.getPompe() == null
        ) {
            return;
        }

        analyserSeuilHeures(controle);
        analyserCosPhi(controle);
        analyserTemperature(controle);
        analyserDebit(controle);
        analyserAnomalieSignalee(controle);
    }

    private void analyserSeuilHeures(
        ControlePompe controle
    ) {
        Pompe pompe = controle.getPompe();

        Double heuresMesurees =
            controle.getHeuresFonctionnement();

        Double seuilPreventif =
            pompe.getSeuilPreventifHeures();

        if (
            heuresMesurees == null
                || seuilPreventif == null
                || seuilPreventif <= 0
                || heuresMesurees < seuilPreventif
        ) {
            return;
        }

        boolean alerteExiste =
            anomalieRepository
                .existeActivePourPompeEtType(
                    pompe.getId(),
                    TypeDetectionAnomalie
                        .SEUIL_HEURES_ATTEINT
                );

        if (alerteExiste) {
            return;
        }

        Anomalie anomalie = new Anomalie();

        anomalie.setTitre(
            "Seuil preventif d'heures atteint"
        );

        anomalie.setDescription(
            "La pompe "
                + pompe.getNumeroPompe()
                + " a atteint "
                + heuresMesurees
                + " h. Son seuil preventif est de "
                + seuilPreventif
                + " h. Une intervention preventive "
                + "doit etre planifiee."
        );

        anomalie.setTypeDetection(
            TypeDetectionAnomalie.SEUIL_HEURES_ATTEINT
        );

        anomalie.setGravite(
            determinerGraviteHeures(
                heuresMesurees,
                pompe.getDureeMaximaleHeures()
            )
        );

        anomalie.setStatut(StatutAnomalie.NOUVELLE);
        anomalie.setValeurMesuree(heuresMesurees);
        anomalie.setValeurSeuil(seuilPreventif);
        anomalie.setUnite("h");
        anomalie.setPompe(pompe);
        anomalie.setTournee(controle.getTournee());
        anomalie.setControle(controle);

        Anomalie anomalieCreee =
            anomalieRepository.enregistrer(anomalie);

        notifierResponsables(anomalieCreee);
    }

    private void analyserCosPhi(
        ControlePompe controle
    ) {
        Double valeur = controle.getCosPhi();
        double limite = COS_PHI_MINIMAL;

        if (valeur == null || valeur >= limite) {
            return;
        }

        GraviteAnomalie gravite;

        if (valeur < 0.50) {
            gravite = GraviteAnomalie.CRITIQUE;
        } else if (valeur < 0.60) {
            gravite = GraviteAnomalie.ELEVEE;
        } else {
            gravite = GraviteAnomalie.MOYENNE;
        }

        creerAnomalieMesure(
            controle,
            TypeDetectionAnomalie.COS_PHI_FAIBLE,
            "Facteur de puissance faible",
            "Le Cos Phi mesure est inferieur "
                + "a la limite generale de 0,70.",
            valeur,
            limite,
            "",
            gravite
        );
    }

    private void analyserTemperature(
        ControlePompe controle
    ) {
        Double valeur = controle.getTemperature();
        double limite = TEMPERATURE_MAXIMALE;

        if (valeur == null || valeur <= limite) {
            return;
        }

        creerAnomalieMesure(
            controle,
            TypeDetectionAnomalie.TEMPERATURE_ELEVEE,
            "Temperature moteur elevee",
            "La temperature du moteur depasse "
                + "la limite generale autorisee.",
            valeur,
            limite,
            "°C",
            determinerGraviteDepassement(
                valeur,
                limite
            )
        );
    }

    private void analyserDebit(
        ControlePompe controle
    ) {
        Pompe pompe = controle.getPompe();

        Double valeur = controle.getDebitMesure();
        Double nominal = pompe.getDebitNominal();
        double tolerance = TOLERANCE_DEBIT_POURCENTAGE;

        if (
            valeur == null
                || nominal == null
                || nominal <= 0
        ) {
            return;
        }

        double ecartPourcentage =
            Math.abs(valeur - nominal)
                / nominal
                * 100.0;

        if (ecartPourcentage <= tolerance) {
            return;
        }

        GraviteAnomalie gravite;

        if (ecartPourcentage >= 50.0) {
            gravite = GraviteAnomalie.CRITIQUE;
        } else if (ecartPourcentage >= 30.0) {
            gravite = GraviteAnomalie.ELEVEE;
        } else {
            gravite = GraviteAnomalie.MOYENNE;
        }

        creerAnomalieMesure(
            controle,
            TypeDetectionAnomalie.DEBIT_ANORMAL,
            "Debit de fonctionnement anormal",
            "Le debit mesure presente un ecart de "
                + String.format("%.1f", ecartPourcentage)
                + " % par rapport au debit nominal. "
                + "La tolerance generale est de 20 %.",
            valeur,
            nominal,
            "m3/h",
            gravite
        );
    }

    private void analyserAnomalieSignalee(
        ControlePompe controle
    ) {
        if (
            !Boolean.TRUE.equals(
                controle.getAnomalieObservee()
            )
        ) {
            return;
        }

        Pompe pompe = controle.getPompe();

        boolean alerteExiste =
            anomalieRepository
                .existeActivePourPompeEtType(
                    pompe.getId(),
                    TypeDetectionAnomalie
                        .ANOMALIE_SIGNALEE
                );

        if (alerteExiste) {
            return;
        }

        Anomalie anomalie = new Anomalie();

        anomalie.setTitre(
            controle.getTypeAnomalie() == null
                ? "Anomalie signalee pendant une tournee"
                : controle.getTypeAnomalie()
        );

        anomalie.setDescription(
            controle.getDescriptionAnomalie() == null
                ? "Une anomalie a ete signalee par "
                    + "l'agent de controle."
                : controle.getDescriptionAnomalie()
        );

        anomalie.setTypeDetection(
            TypeDetectionAnomalie.ANOMALIE_SIGNALEE
        );

        anomalie.setGravite(
            convertirGravite(
                controle.getGraviteAnomalie()
            )
        );

        anomalie.setStatut(StatutAnomalie.NOUVELLE);
        anomalie.setPompe(pompe);
        anomalie.setTournee(controle.getTournee());
        anomalie.setControle(controle);

        Anomalie anomalieCreee =
            anomalieRepository.enregistrer(anomalie);

        notifierResponsables(anomalieCreee);
    }

    private GraviteAnomalie determinerGraviteHeures(
        Double heuresMesurees,
        Double dureeMaximale
    ) {
        if (
            dureeMaximale != null
                && heuresMesurees >= dureeMaximale
        ) {
            return GraviteAnomalie.CRITIQUE;
        }

        return GraviteAnomalie.ELEVEE;
    }

    private GraviteAnomalie
        determinerGraviteDepassement(
            Double valeur,
            Double limite
        ) {
        double rapport = valeur / limite;

        if (rapport >= 1.50) {
            return GraviteAnomalie.CRITIQUE;
        }

        if (rapport >= 1.20) {
            return GraviteAnomalie.ELEVEE;
        }

        return GraviteAnomalie.MOYENNE;
    }

    private GraviteAnomalie convertirGravite(
        String gravite
    ) {
        if (gravite == null || gravite.isBlank()) {
            return GraviteAnomalie.MOYENNE;
        }

        try {
            return GraviteAnomalie.valueOf(
                gravite.trim().toUpperCase()
            );
        } catch (IllegalArgumentException exception) {
            return GraviteAnomalie.MOYENNE;
        }
    }

    private void creerAnomalieMesure(
        ControlePompe controle,
        TypeDetectionAnomalie type,
        String titre,
        String description,
        Double valeurMesuree,
        Double valeurSeuil,
        String unite,
        GraviteAnomalie gravite
    ) {
        Pompe pompe = controle.getPompe();

        boolean existe =
            anomalieRepository
                .existeActivePourPompeEtType(
                    pompe.getId(),
                    type
                );

        if (existe) {
            return;
        }

        Anomalie anomalie = new Anomalie();

        anomalie.setTitre(titre);

        anomalie.setDescription(
            description
                + " Valeur mesuree : "
                + valeurMesuree
                + " "
                + unite
                + ". Limite : "
                + valeurSeuil
                + " "
                + unite
                + "."
        );

        anomalie.setTypeDetection(type);
        anomalie.setGravite(gravite);
        anomalie.setStatut(StatutAnomalie.NOUVELLE);
        anomalie.setValeurMesuree(valeurMesuree);
        anomalie.setValeurSeuil(valeurSeuil);
        anomalie.setUnite(unite);
        anomalie.setPompe(pompe);
        anomalie.setTournee(controle.getTournee());
        anomalie.setControle(controle);

        Anomalie anomalieCreee =
            anomalieRepository.enregistrer(anomalie);

        notifierResponsables(anomalieCreee);
    }

    private void notifierResponsables(
        Anomalie anomalie
    ) {
        List<Utilisateur> responsables =
            utilisateurRepository
                .rechercherActifsParType(
                    TypeUtilisateur
                        .RESPONSABLE_MAINTENANCE
                );

        for (Utilisateur responsable : responsables) {
            notificationService.creerSiAbsente(
                responsable.getId(),
                TypeNotification.ANOMALIE_SIGNALEE,
                "Nouvelle anomalie signalee",
                "Une anomalie "
                    + anomalie
                        .getGravite()
                        .name()
                        .toLowerCase()
                    + " a ete detectee sur la pompe "
                    + anomalie
                        .getPompe()
                        .getNumeroPompe()
                    + " : "
                    + anomalie.getTitre()
                    + ".",
                "ANOMALIE-"
                    + anomalie.getId()
                    + "-UTILISATEUR-"
                    + responsable.getId(),
                "ANOMALIE",
                anomalie.getId()
            );
        }
    }
}