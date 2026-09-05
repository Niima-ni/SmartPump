package ma.smartpump.tournee.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;
import ma.smartpump.controle.repository.ControlePompeRepository;
import ma.smartpump.notification.entity.TypeNotification;
import ma.smartpump.notification.service.NotificationService;
import ma.smartpump.pompe.repository.PompeRepository;
import ma.smartpump.station.entity.StationPompage;
import ma.smartpump.station.repository.StationRepository;
import ma.smartpump.tournee.dto.TourneeAffectationRequest;
import ma.smartpump.tournee.dto.TourneeCreationRequest;
import ma.smartpump.tournee.dto.TourneeResponse;
import ma.smartpump.tournee.dto.TourneeStatutRequest;
import ma.smartpump.tournee.entity.StatutTournee;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.tournee.mapper.TourneeMapper;
import ma.smartpump.tournee.repository.TourneeRepository;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;

import java.time.LocalDateTime;
import java.util.List;

@ApplicationScoped
public class TourneeService {

    @Inject
    private TourneeRepository tourneeRepository;

    @Inject
    private StationRepository stationRepository;

    @Inject
    private UtilisateurRepository utilisateurRepository;

    @Inject
    private TourneeMapper tourneeMapper;

    @Inject
    private PompeRepository pompeRepository;

    @Inject
    private ControlePompeRepository controlePompeRepository;

    @Inject
    private NotificationService notificationService;

    public List<TourneeResponse> trouverToutes() {
        return tourneeRepository.trouverToutes()
            .stream()
            .map(tourneeMapper::versResponse)
            .toList();
    }

    public TourneeResponse trouverParId(Long id) {
        verifierId(id);

        return tourneeMapper.versResponse(
            trouverEntiteParId(id)
        );
    }

    public List<TourneeResponse> trouverParStation(
        Long stationId
    ) {
        verifierId(stationId);

        stationRepository.trouverParId(stationId)
            .orElseThrow(
                () -> new NotFoundException(
                    "Station introuvable"
                )
            );

        return tourneeRepository
            .trouverParStation(stationId)
            .stream()
            .map(tourneeMapper::versResponse)
            .toList();
    }

    public List<TourneeResponse> trouverParResponsable(
        Long responsableId
    ) {
        verifierId(responsableId);

        utilisateurRepository
            .rechercherParId(responsableId)
            .orElseThrow(
                () -> new NotFoundException(
                    "Responsable introuvable"
                )
            );

        return tourneeRepository
            .trouverParResponsable(responsableId)
            .stream()
            .map(tourneeMapper::versResponse)
            .toList();
    }

    public List<TourneeResponse> trouverParAgentControle(
        Long agentControleId
    ) {
        verifierId(agentControleId);

        Utilisateur agent = utilisateurRepository
            .rechercherParId(agentControleId)
            .orElseThrow(
                () -> new NotFoundException(
                    "Agent de controle introuvable"
                )
            );

        verifierRoleAgentControle(agent);

        return tourneeRepository
            .trouverParAgentControle(agentControleId)
            .stream()
            .map(tourneeMapper::versResponse)
            .toList();
    }

    @Transactional
    public TourneeResponse creer(
        TourneeCreationRequest request
    ) {
        verifierCreation(request);

        StationPompage station = stationRepository
            .trouverParId(request.getStationId())
            .orElseThrow(
                () -> new NotFoundException(
                    "Station introuvable"
                )
            );

        Utilisateur responsable = utilisateurRepository
            .rechercherParId(request.getResponsableId())
            .orElseThrow(
                () -> new NotFoundException(
                    "Responsable introuvable"
                )
            );

        if (!responsable.isActif()) {
            throw new BadRequestException(
                "Le responsable selectionne est inactif"
            );
        }

        if (
            responsable.getTypeUtilisateur()
                != TypeUtilisateur.RESPONSABLE_MAINTENANCE
        ) {
            throw new BadRequestException(
                "L'utilisateur selectionne n'est pas "
                    + "un responsable de maintenance"
            );
        }

        Tournee tournee = new Tournee();

        tournee.setTitre(request.getTitre().trim());
        tournee.setDatePrevue(request.getDatePrevue());
        tournee.setStation(station);
        tournee.setResponsable(responsable);
        tournee.setStatut(StatutTournee.PLANIFIEE);
        tournee.setObservationsGenerales(
            nettoyer(request.getObservationsGenerales())
        );

        Tournee tourneeEnregistree =
            tourneeRepository.enregistrer(tournee);

        return tourneeMapper.versResponse(
            tourneeEnregistree
        );
    }

    @Transactional
    public TourneeResponse affecterAgent(
        Long id,
        TourneeAffectationRequest request
    ) {
        verifierId(id);

        if (
            request == null
            || request.getAgentControleId() == null
        ) {
            throw new BadRequestException(
                "L'agent de controle est obligatoire"
            );
        }

        verifierId(request.getAgentControleId());

        Tournee tournee = trouverEntiteParId(id);

        if (
            tournee.getStatut() == StatutTournee.EN_COURS
            || tournee.getStatut() == StatutTournee.TERMINEE
            || tournee.getStatut() == StatutTournee.ANNULEE
        ) {
            throw new BadRequestException(
                "Cette tournee ne peut plus etre affectee"
            );
        }

        Utilisateur agent = utilisateurRepository
            .rechercherParId(request.getAgentControleId())
            .orElseThrow(
                () -> new NotFoundException(
                    "Agent de controle introuvable"
                )
            );

        verifierRoleAgentControle(agent);

        tournee.setAgentControle(agent);
        tournee.setStatut(StatutTournee.AFFECTEE);

        Tournee tourneeModifiee =
            tourneeRepository.modifier(tournee);

        notificationService.creerSiAbsente(
            agent.getId(),
            TypeNotification.TOURNEE_AFFECTEE,
            "Nouvelle tournee affectee",
            "La tournee "
                + tournee.getTitre()
                + " vous a ete affectee.",
            "TOURNEE-"
                + tournee.getId()
                + "-AFFECTATION-"
                + agent.getId(),
            "TOURNEE",
            tournee.getId()
        );

        return tourneeMapper.versResponse(
            tourneeModifiee
        );
    }

    @Transactional
    public TourneeResponse modifierStatut(
        Long id,
        TourneeStatutRequest request
    ) {
        verifierId(id);

        if (request == null || request.getStatut() == null) {
            throw new BadRequestException(
                "Le statut de la tournee est obligatoire"
            );
        }

        Tournee tournee = trouverEntiteParId(id);
        StatutTournee nouveauStatut = request.getStatut();

        if (
            nouveauStatut == StatutTournee.EN_COURS
            && tournee.getAgentControle() == null
        ) {
            throw new BadRequestException(
                "La tournee doit etre affectee a un agent "
                    + "avant son demarrage"
            );
        }

        if (
            nouveauStatut == StatutTournee.AFFECTEE
            && tournee.getAgentControle() == null
        ) {
            throw new BadRequestException(
                "Utilisez l'endpoint d'affectation pour "
                    + "selectionner un agent"
            );
        }

        verifierTransition(
            tournee.getStatut(),
            nouveauStatut
        );

        LocalDateTime maintenant = LocalDateTime.now();

        if (nouveauStatut == StatutTournee.EN_COURS) {
            tournee.setDateDebut(maintenant);
            tournee.setDateFin(null);
        }

        if (nouveauStatut == StatutTournee.TERMINEE) {
            verifierToutesLesPompesControlees(tournee);
            tournee.setDateFin(maintenant);
        }

        if (nouveauStatut == StatutTournee.ANNULEE) {
            tournee.setDateFin(null);
        }

        tournee.setStatut(nouveauStatut);

        if (request.getObservationsGenerales() != null) {
            tournee.setObservationsGenerales(
                nettoyer(request.getObservationsGenerales())
            );
        }

        Tournee tourneeModifiee =
            tourneeRepository.modifier(tournee);

        if (nouveauStatut == StatutTournee.TERMINEE) {
            String nomAgent =
                tournee.getAgentControle().getPrenom()
                    + " "
                    + tournee.getAgentControle().getNom();

            String nomStation =
                tournee.getStation().getNomStation();

            notificationService.creerSiAbsente(
                tournee.getResponsable().getId(),
                TypeNotification.TOURNEE_TERMINEE,
                "Tournee terminee - "
                    + tournee.getTitre(),
                "La tournee « "
                    + tournee.getTitre()
                    + " » concernant la station « "
                    + nomStation
                    + " » a ete terminee par l'agent "
                    + nomAgent
                    + ".",
                "TOURNEE-"
                    + tournee.getId()
                    + "-TERMINEE-"
                    + tournee.getResponsable().getId(),
                "TOURNEE",
                tournee.getId()
            );
        }

        return tourneeMapper.versResponse(
            tourneeModifiee
        );
    }

    @Transactional
    public void supprimer(Long id) {
        verifierId(id);

        Tournee tournee = trouverEntiteParId(id);

        if (tournee.getStatut() == StatutTournee.EN_COURS) {
            throw new BadRequestException(
                "Une tournee en cours ne peut pas etre supprimee"
            );
        }

        if (tournee.getStatut() == StatutTournee.TERMINEE) {
            throw new BadRequestException(
                "Une tournee terminee ne peut pas etre supprimee"
            );
        }

        tourneeRepository.supprimer(tournee);
    }

    private Tournee trouverEntiteParId(Long id) {
        return tourneeRepository.trouverParId(id)
            .orElseThrow(
                () -> new NotFoundException(
                    "Tournee introuvable"
                )
            );
    }

    private void verifierCreation(
        TourneeCreationRequest request
    ) {
        if (request == null) {
            throw new BadRequestException(
                "Les informations de la tournee sont obligatoires"
            );
        }

        if (
            request.getTitre() == null
            || request.getTitre().isBlank()
        ) {
            throw new BadRequestException(
                "Le titre est obligatoire"
            );
        }

        if (request.getDatePrevue() == null) {
            throw new BadRequestException(
                "La date prevue est obligatoire"
            );
        }

        if (request.getStationId() == null) {
            throw new BadRequestException(
                "La station est obligatoire"
            );
        }

        if (request.getResponsableId() == null) {
            throw new BadRequestException(
                "Le responsable est obligatoire"
            );
        }
    }

    private void verifierRoleAgentControle(Utilisateur utilisateur) {
        if (
            utilisateur.getTypeUtilisateur()
                != TypeUtilisateur.AGENT_CONTROLE
        ) {
            throw new BadRequestException(
                "L'utilisateur selectionne n'est pas un agent de controle"
            );
        }

        if (!utilisateur.isActif()) {
            throw new BadRequestException(
                "L'agent de controle selectionne est inactif"
            );
        }
    }

    private void verifierToutesLesPompesControlees(
        Tournee tournee
    ) {
        Long stationId = tournee.getStation().getId();

        long nombrePompes = pompeRepository
            .trouverActivesParStationId(stationId)
            .size();

        if (nombrePompes == 0) {
            throw new BadRequestException(
                "La station ne contient aucune pompe"
            );
        }

        long nombreControles =
            controlePompeRepository.compterParTournee(
                tournee.getId()
            );

        if (nombreControles < nombrePompes) {
            long nombreRestant =
                nombrePompes - nombreControles;

            throw new BadRequestException(
                "La tournee ne peut pas etre terminee : "
                    + nombreRestant
                    + " pompe(s) reste(nt) a controler"
            );
        }
    }

    private void verifierTransition(
        StatutTournee statutActuel,
        StatutTournee nouveauStatut
    ) {
        if (statutActuel == nouveauStatut) {
            return;
        }

        boolean transitionValide =
            statutActuel == StatutTournee.PLANIFIEE
                && (
                    nouveauStatut == StatutTournee.AFFECTEE
                    || nouveauStatut == StatutTournee.ANNULEE
                )
            || statutActuel == StatutTournee.AFFECTEE
                && (
                    nouveauStatut == StatutTournee.EN_COURS
                    || nouveauStatut == StatutTournee.ANNULEE
                )
            || statutActuel == StatutTournee.EN_COURS
                && nouveauStatut == StatutTournee.TERMINEE;

        if (!transitionValide) {
            throw new BadRequestException(
                "Transition de statut non autorisee : "
                    + statutActuel
                    + " vers "
                    + nouveauStatut
            );
        }
    }

    private void verifierId(Long id) {
        if (id == null || id <= 0) {
            throw new BadRequestException(
                "Identifiant invalide"
            );
        }
    }

    private String nettoyer(String valeur) {
        if (valeur == null || valeur.isBlank()) {
            return null;
        }

        return valeur.trim();
    }
}