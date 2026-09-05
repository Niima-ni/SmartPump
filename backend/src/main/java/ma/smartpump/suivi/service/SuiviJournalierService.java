package ma.smartpump.suivi.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;
import ma.smartpump.suivi.dto.SuiviJournalierCreationRequest;
import ma.smartpump.suivi.dto.SuiviJournalierResponse;
import ma.smartpump.suivi.dto.SuiviValidationRequest;
import ma.smartpump.suivi.entity.SuiviJournalierStation;
import ma.smartpump.suivi.mapper.SuiviJournalierMapper;
import ma.smartpump.suivi.repository.SuiviJournalierRepository;
import ma.smartpump.tournee.entity.StatutTournee;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.tournee.repository.TourneeRepository;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;

import java.time.LocalDateTime;
import java.util.List;

@ApplicationScoped
public class SuiviJournalierService {

    @Inject
    private SuiviJournalierRepository suiviRepository;

    @Inject
    private TourneeRepository tourneeRepository;

    @Inject
    private SuiviJournalierMapper suiviMapper;

    @Inject
    private UtilisateurRepository utilisateurRepository;

    public List<SuiviJournalierResponse> trouverTous() {
        return suiviRepository
            .trouverTous()
            .stream()
            .map(suiviMapper::versResponse)
            .toList();
    }

    public SuiviJournalierResponse trouverParId(Long id) {
        if (id == null) {
            throw new BadRequestException(
                "L'identifiant du suivi est obligatoire"
            );
        }

        SuiviJournalierStation suivi = suiviRepository
            .trouverParId(id)
            .orElseThrow(
                () -> new NotFoundException(
                    "Suivi journalier introuvable"
                )
            );

        return suiviMapper.versResponse(suivi);
    }

    public SuiviJournalierResponse trouverParTournee(
        Long tourneeId
    ) {
        if (tourneeId == null) {
            throw new BadRequestException(
                "L'identifiant de la tournee est obligatoire"
            );
        }

        tourneeRepository
            .trouverParId(tourneeId)
            .orElseThrow(
                () -> new NotFoundException(
                    "Tournee introuvable"
                )
            );

        SuiviJournalierStation suivi = suiviRepository
            .trouverParTournee(tourneeId)
            .orElseThrow(
                () -> new NotFoundException(
                    "Aucun suivi journalier pour cette tournee"
                )
            );

        return suiviMapper.versResponse(suivi);
    }

    public List<SuiviJournalierResponse> trouverParStation(
        Long stationId
    ) {
        if (stationId == null) {
            throw new BadRequestException(
                "L'identifiant de la station est obligatoire"
            );
        }

        return suiviRepository
            .trouverParStation(stationId)
            .stream()
            .map(suiviMapper::versResponse)
            .toList();
    }

    @Transactional
    public SuiviJournalierResponse creer(
        SuiviJournalierCreationRequest request
    ) {
        validerRequest(request);

        Tournee tournee = tourneeRepository
            .trouverParId(request.getTourneeId())
            .orElseThrow(
                () -> new NotFoundException(
                    "Tournee introuvable"
                )
            );

        verifierTourneeEnCours(tournee);
        verifierSuiviNonExistant(tournee.getId());

        SuiviJournalierStation suivi =
            new SuiviJournalierStation();

        suivi.setTournee(tournee);
        suivi.setDateSuivi(request.getDateSuivi());
        suivi.setIndexCompteurPrecedent(
            request.getIndexCompteurPrecedent()
        );
        suivi.setIndexCompteurActuel(
            request.getIndexCompteurActuel()
        );
        suivi.setEnergieActiveConsommee(
            request.getEnergieActiveConsommee()
        );
        suivi.setEnergieReactive(
            request.getEnergieReactive()
        );
        suivi.setTempsMarcheTotal(
            request.getTempsMarcheTotal()
        );
        suivi.setVolumeEauPompee(
            request.getVolumeEauPompee()
        );
        suivi.setVolumeEstime(
            request.getVolumeEstime()
        );
        suivi.setObservations(
            nettoyerTexte(request.getObservations())
        );
        suivi.setEvenementsParticuliers(
            nettoyerTexte(
                request.getEvenementsParticuliers()
            )
        );

        SuiviJournalierStation suiviCree =
            suiviRepository.enregistrer(suivi);

        return suiviMapper.versResponse(suiviCree);
    }

    @Transactional
    public SuiviJournalierResponse valider(
        Long suiviId,
        SuiviValidationRequest request
    ) {
        if (suiviId == null) {
            throw new BadRequestException(
                "L'identifiant du suivi est obligatoire"
            );
        }

        if (
            request == null
                || request.getValidateurId() == null
        ) {
            throw new BadRequestException(
                "Le validateur est obligatoire"
            );
        }

        SuiviJournalierStation suivi = suiviRepository
            .trouverParId(suiviId)
            .orElseThrow(
                () -> new NotFoundException(
                    "Suivi journalier introuvable"
                )
            );

        if (suivi.getDateValidation() != null) {
            throw new BadRequestException(
                "Ce suivi journalier est deja valide"
            );
        }

        Utilisateur validateur = utilisateurRepository
            .rechercherParId(request.getValidateurId())
            .orElseThrow(
                () -> new NotFoundException(
                    "Validateur introuvable"
                )
            );

        if (!validateur.isActif()) {
            throw new BadRequestException(
                "Le compte du validateur est inactif"
            );
        }

        if (
            validateur.getTypeUtilisateur()
                != TypeUtilisateur.RESPONSABLE_MAINTENANCE
        ) {
            throw new BadRequestException(
                "Seul un responsable peut valider un suivi"
            );
        }

        suivi.setValidateur(validateur);
        suivi.setDateValidation(LocalDateTime.now());

        SuiviJournalierStation suiviValide =
            suiviRepository.modifier(suivi);

        return suiviMapper.versResponse(suiviValide);
    }

    private void validerRequest(
        SuiviJournalierCreationRequest request
    ) {
        if (request == null) {
            throw new BadRequestException(
                "Les donnees du suivi sont obligatoires"
            );
        }

        if (request.getTourneeId() == null) {
            throw new BadRequestException(
                "La tournee est obligatoire"
            );
        }

        validerValeurNonNegative(
            request.getIndexCompteurPrecedent(),
            "L'index precedent ne peut pas etre negatif"
        );
        validerValeurNonNegative(
            request.getIndexCompteurActuel(),
            "L'index actuel ne peut pas etre negatif"
        );
        validerValeurNonNegative(
            request.getEnergieActiveConsommee(),
            "L'energie active ne peut pas etre negative"
        );
        validerValeurNonNegative(
            request.getEnergieReactive(),
            "L'energie reactive ne peut pas etre negative"
        );
        validerValeurNonNegative(
            request.getTempsMarcheTotal(),
            "Le temps de marche ne peut pas etre negatif"
        );
        validerValeurNonNegative(
            request.getVolumeEauPompee(),
            "Le volume d'eau pompe ne peut pas etre negatif"
        );

        if (
            request.getIndexCompteurPrecedent() != null
                && request.getIndexCompteurActuel() != null
                && request.getIndexCompteurActuel()
                    < request.getIndexCompteurPrecedent()
        ) {
            throw new BadRequestException(
                "L'index actuel doit etre superieur ou egal a l'index precedent"
            );
        }
    }

    private void verifierTourneeEnCours(Tournee tournee) {
        if (tournee.getStatut() != StatutTournee.EN_COURS) {
            throw new BadRequestException(
                "La tournee doit etre en cours pour enregistrer un suivi"
            );
        }
    }

    private void verifierSuiviNonExistant(Long tourneeId) {
        boolean suiviExiste = suiviRepository
            .trouverParTournee(tourneeId)
            .isPresent();

        if (suiviExiste) {
            throw new BadRequestException(
                "Un suivi journalier existe deja pour cette tournee"
            );
        }
    }

    private void validerValeurNonNegative(
        Double valeur,
        String message
    ) {
        if (valeur != null && valeur < 0) {
            throw new BadRequestException(message);
        }
    }

    private String nettoyerTexte(String texte) {
        if (texte == null || texte.isBlank()) {
            return null;
        }

        return texte.trim();
    }
}