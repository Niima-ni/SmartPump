package ma.smartpump.releve.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.pompe.repository.PompeRepository;
import ma.smartpump.releve.dto.ReleveJournalierCreationRequest;
import ma.smartpump.releve.dto.ReleveJournalierResponse;
import ma.smartpump.releve.entity.ReleveJournalierPompe;
import ma.smartpump.releve.mapper.ReleveJournalierMapper;
import ma.smartpump.releve.repository.ReleveJournalierRepository;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.tournee.repository.TourneeRepository;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class ReleveJournalierService {

    private static final BigDecimal DUREE_MAXIMALE =
        new BigDecimal("24.00");

    @Inject
    private ReleveJournalierRepository releveRepository;

    @Inject
    private ReleveJournalierMapper releveMapper;

    @Inject
    private PompeRepository pompeRepository;

    @Inject
    private TourneeRepository tourneeRepository;

    @Inject
    private UtilisateurRepository utilisateurRepository;

    public List<ReleveJournalierResponse> listerTous() {
        return releveRepository.trouverTous()
            .stream()
            .map(releveMapper::versResponse)
            .toList();
    }

    public ReleveJournalierResponse trouverParId(Long id) {
        return releveMapper.versResponse(
            obtenirReleve(id)
        );
    }

    public List<ReleveJournalierResponse> listerParPompe(
        Long pompeId
    ) {
        obtenirPompe(pompeId);

        return releveRepository.trouverParPompe(pompeId)
            .stream()
            .map(releveMapper::versResponse)
            .toList();
    }

    public Optional<BigDecimal> trouverDernierIndex(
        Long pompeId,
        LocalDate avantDate
    ) {
        obtenirPompe(pompeId);

        if (avantDate == null) {
            throw new IllegalArgumentException(
                "La date de recherche est obligatoire"
            );
        }

        return releveRepository.trouverDernierIndex(
            pompeId,
            avantDate
        );
    }

    @Transactional
    public ReleveJournalierResponse creer(
        ReleveJournalierCreationRequest request
    ) {
        verifierUnicite(
            request.getTourneeId(),
            request.getPompeId()
        );

        verifierIndexEtTempsMarche(request);

        Pompe pompe = obtenirPompe(request.getPompeId());

        Tournee tournee = obtenirTournee(request.getTourneeId());

        Utilisateur agentControle =
            obtenirAgentControle(request.getAgentControleId());

        if (
            tournee.getStation() == null
                || pompe.getStation() == null
                || !tournee.getStation().getId()
                    .equals(pompe.getStation().getId())
        ) {
            throw new IllegalArgumentException(
                "La pompe ne fait pas partie de la station "
                    + "de cette tournee"
            );
        }

        if (
            tournee.getAgentControle() == null
                || !tournee.getAgentControle().getId()
                    .equals(agentControle.getId())
        ) {
            throw new IllegalArgumentException(
                "Cet agent de controle n'est pas affecte "
                    + "a cette tournee"
            );
        }

        ReleveJournalierPompe releve =
            releveMapper.versEntity(
                request,
                pompe,
                tournee,
                agentControle
            );

        releveRepository.enregistrer(releve);

        pompe.setHeuresFonctionnementActuelles(
            request.getIndexJourActuel().doubleValue()
        );

        return releveMapper.versResponse(releve);
    }

    @Transactional
    public void supprimer(Long id) {
        ReleveJournalierPompe releve = obtenirReleve(id);
        releveRepository.supprimer(releve);
    }

    private void verifierUnicite(
        Long tourneeId,
        Long pompeId
    ) {
        if (
            releveRepository.existeParTourneeEtPompe(
                tourneeId,
                pompeId
            )
        ) {
            throw new IllegalArgumentException(
                "Cette pompe a deja ete controlee "
                    + "pendant cette tournee"
            );
        }
    }

    private void verifierIndexEtTempsMarche(
        ReleveJournalierCreationRequest request
    ) {
        BigDecimal indexPrecedent =
            request.getIndexJourPrecedent();

        BigDecimal indexActuel =
            request.getIndexJourActuel();

        if (indexActuel.compareTo(indexPrecedent) < 0) {
            throw new IllegalArgumentException(
                "L'index actuel ne peut pas etre inferieur "
                    + "a l'index precedent"
            );
        }

        BigDecimal tempsMarche =
            indexActuel.subtract(indexPrecedent);

        if (tempsMarche.compareTo(DUREE_MAXIMALE) > 0) {
            throw new IllegalArgumentException(
                "Le temps de marche journalier "
                    + "ne peut pas depasser 24 heures"
            );
        }

        releveRepository.trouverDernierIndex(
            request.getPompeId(),
            request.getDateReleve()
        ).ifPresent(dernierIndex -> {
            if (indexPrecedent.compareTo(dernierIndex) != 0) {
                throw new IllegalArgumentException(
                    "L'index precedent doit correspondre "
                        + "au dernier index enregistre : "
                        + dernierIndex
                );
            }
        });
    }

    private ReleveJournalierPompe obtenirReleve(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant du releve est invalide"
            );
        }

        return releveRepository.trouverParId(id)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Releve introuvable avec l'identifiant : "
                        + id
                )
            );
    }

    private Pompe obtenirPompe(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant de la pompe est invalide"
            );
        }

        return pompeRepository.trouverParId(id)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Pompe introuvable avec l'identifiant : "
                        + id
                )
            );
    }

    private Tournee obtenirTournee(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant de la tournee est invalide"
            );
        }

        return tourneeRepository.trouverParId(id)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Tournee introuvable avec l'identifiant : "
                        + id
                )
            );
    }

    private Utilisateur obtenirAgentControle(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant de l'agent de controle est invalide"
            );
        }

        Utilisateur utilisateur =
            utilisateurRepository.rechercherParId(id)
                .orElseThrow(
                    () -> new IllegalArgumentException(
                        "Agent de controle introuvable avec "
                            + "l'identifiant : "
                            + id
                    )
                );

        if (!utilisateur.isActif()) {
            throw new IllegalArgumentException(
                "L'agent de controle selectionne est inactif"
            );
        }

        if (
            utilisateur.getTypeUtilisateur()
                != TypeUtilisateur.AGENT_CONTROLE
        ) {
            throw new IllegalArgumentException(
                "L'utilisateur selectionne "
                    + "n'est pas un agent de controle"
            );
        }

        return utilisateur;
    }
}