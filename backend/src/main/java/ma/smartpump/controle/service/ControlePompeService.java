package ma.smartpump.controle.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.NotFoundException;
import ma.smartpump.controle.dto.ControlePompeCreationRequest;
import ma.smartpump.controle.dto.ControlePompeResponse;
import ma.smartpump.controle.entity.ControlePompe;
import ma.smartpump.controle.mapper.ControlePompeMapper;
import ma.smartpump.controle.repository.ControlePompeRepository;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.pompe.entity.EtatPompe;
import ma.smartpump.pompe.repository.PompeRepository;
import ma.smartpump.tournee.entity.StatutTournee;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.tournee.repository.TourneeRepository;
import ma.smartpump.anomalie.service.AnomalieService;

import java.util.List;

@ApplicationScoped
public class ControlePompeService {

    @Inject
    private ControlePompeRepository controleRepository;

    @Inject
    private TourneeRepository tourneeRepository;

    @Inject
    private PompeRepository pompeRepository;

    @Inject
    private ControlePompeMapper controleMapper;

    @Inject
    private AnomalieService anomalieService;

    public List<ControlePompeResponse> trouverTous() {
        return controleRepository
            .trouverTous()
            .stream()
            .map(controleMapper::versResponse)
            .toList();
    }

    public ControlePompeResponse trouverParId(Long id) {
        if (id == null) {
            throw new BadRequestException(
                "L'identifiant du controle est obligatoire"
            );
        }

        ControlePompe controle = controleRepository
            .trouverParId(id)
            .orElseThrow(
                () -> new NotFoundException(
                    "Controle de pompe introuvable"
                )
            );

        return controleMapper.versResponse(controle);
    }

    public List<ControlePompeResponse> trouverParTournee(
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

        return controleRepository
            .trouverParTournee(tourneeId)
            .stream()
            .map(controleMapper::versResponse)
            .toList();
    }

    @Transactional
    public ControlePompeResponse creer(
        ControlePompeCreationRequest request
    ) {
        validerRequest(request);

        Tournee tournee = tourneeRepository
            .trouverParId(request.getTourneeId())
            .orElseThrow(
                () -> new NotFoundException(
                    "Tournee introuvable"
                )
            );

        Pompe pompe = pompeRepository
            .trouverParId(request.getPompeId())
            .orElseThrow(
                () -> new NotFoundException(
                    "Pompe introuvable"
                )
            );

        verifierTourneeEnCours(tournee);
        
        if (pompe.getEtatPompe() == EtatPompe.REMPLACEE) {
            throw new BadRequestException(
                "Une pompe remplacee ne peut plus etre controlee"
            );
        }
        
        verifierPompeDeLaStation(tournee, pompe);

        verifierControleNonExistant(
            tournee.getId(),
            pompe.getId()
        );

        verifierHeuresFonctionnement(pompe, request);

        mettreAJourCompteurPompe(pompe, request);

        ControlePompe controle = new ControlePompe();

        controle.setTournee(tournee);
        controle.setPompe(pompe);

        controle.setHeuresFonctionnement(
            request.getHeuresFonctionnement()
        );
        controle.setCosPhi(request.getCosPhi());
        controle.setCourant(request.getCourant());
        controle.setTemperature(request.getTemperature());
        controle.setVibration(request.getVibration());
        controle.setDebitMesure(request.getDebitMesure());

        boolean anomalieObservee =
            Boolean.TRUE.equals(
                request.getAnomalieObservee()
            );

        controle.setAnomalieObservee(anomalieObservee);

        if (anomalieObservee) {
            controle.setTypeAnomalie(
                nettoyerTexte(request.getTypeAnomalie())
            );
            controle.setDescriptionAnomalie(
                nettoyerTexte(
                    request.getDescriptionAnomalie()
                )
            );
            controle.setGraviteAnomalie(
                nettoyerTexte(request.getGraviteAnomalie())
                    .toUpperCase()
            );
        } else {
            controle.setTypeAnomalie(null);
            controle.setDescriptionAnomalie(null);
            controle.setGraviteAnomalie(null);
        }

        controle.setObservations(
            nettoyerTexte(request.getObservations())
        );

        ControlePompe controleCree =
            controleRepository.enregistrer(controle);

        anomalieService.analyserControle(controleCree);

        return controleMapper.versResponse(controleCree);
    }

    private void validerRequest(
        ControlePompeCreationRequest request
    ) {
        if (request == null) {
            throw new BadRequestException(
                "Les donnees du controle sont obligatoires"
            );
        }

        if (request.getTourneeId() == null) {
            throw new BadRequestException(
                "La tournee est obligatoire"
            );
        }

        if (request.getPompeId() == null) {
            throw new BadRequestException(
                "La pompe est obligatoire"
            );
        }

        verifierNombrePositifOuNul(
            request.getHeuresFonctionnement(),
            "Les heures de fonctionnement"
        );

        if (
            request.getCosPhi() == null
                || request.getCosPhi() < 0
                || request.getCosPhi() > 1
        ) {
            throw new BadRequestException(
                "Le cos phi doit etre compris entre 0 et 1"
            );
        }

        verifierNombrePositifOuNul(
            request.getCourant(),
            "Le courant"
        );
        verifierNombrePositifOuNul(
            request.getTemperature(),
            "La temperature"
        );
        verifierNombrePositifOuNul(
            request.getVibration(),
            "La vibration"
        );
        verifierNombrePositifOuNul(
            request.getDebitMesure(),
            "Le debit mesure"
        );

        if (
            Boolean.TRUE.equals(
                request.getAnomalieObservee()
            )
        ) {
            if (texteVide(request.getTypeAnomalie())) {
                throw new BadRequestException(
                    "Le type d'anomalie est obligatoire"
                );
            }

            if (
                texteVide(
                    request.getDescriptionAnomalie()
                )
            ) {
                throw new BadRequestException(
                    "La description de l'anomalie est obligatoire"
                );
            }

            String gravite = nettoyerTexte(
                request.getGraviteAnomalie()
            );

            if (
                gravite == null
                    || (
                        !gravite.equalsIgnoreCase("FAIBLE")
                            && !gravite.equalsIgnoreCase("MOYENNE")
                            && !gravite.equalsIgnoreCase("ELEVEE")
                            && !gravite.equalsIgnoreCase("CRITIQUE")
                    )
            ) {
                throw new BadRequestException(
                    "La gravite doit etre FAIBLE, MOYENNE, ELEVEE ou CRITIQUE"
                );
            }
        }
    }

    private void verifierNombrePositifOuNul(
        Double valeur,
        String nomChamp
    ) {
        if (valeur == null) {
            throw new BadRequestException(
                nomChamp + " est obligatoire"
            );
        }

        if (!Double.isFinite(valeur) || valeur < 0) {
            throw new BadRequestException(
                nomChamp
                    + " doit etre un nombre positif ou nul"
            );
        }
    }

    private void verifierTourneeEnCours(Tournee tournee) {
        if (tournee.getStatut() != StatutTournee.EN_COURS) {
            throw new BadRequestException(
                "La tournee doit etre en cours pour enregistrer un controle"
            );
        }
    }

    private void verifierPompeDeLaStation(
        Tournee tournee,
        Pompe pompe
    ) {
        if (
            tournee.getStation() == null
                || pompe.getStation() == null
                || !tournee
                    .getStation()
                    .getId()
                    .equals(pompe.getStation().getId())
        ) {
            throw new BadRequestException(
                "Cette pompe n'appartient pas a la station de la tournee"
            );
        }
    }

    private void verifierControleNonExistant(
        Long tourneeId,
        Long pompeId
    ) {
        boolean controleExiste = controleRepository
            .trouverParTourneeEtPompe(
                tourneeId,
                pompeId
            )
            .isPresent();

        if (controleExiste) {
            throw new BadRequestException(
                "Cette pompe a deja ete controlee pendant cette tournee"
            );
        }
    }

    private void verifierHeuresFonctionnement(
        Pompe pompe,
        ControlePompeCreationRequest request
    ) {
        Double nouvellesHeures =
            request.getHeuresFonctionnement();

        Double heuresActuelles =
            pompe.getHeuresFonctionnementActuelles();

        if (
            heuresActuelles != null
                && nouvellesHeures < heuresActuelles
        ) {
            throw new BadRequestException(
                "Les heures saisies ne peuvent pas etre "
                    + "inferieures au dernier compteur de la pompe ("
                    + heuresActuelles
                    + " h)"
            );
        }
    }

    private void mettreAJourCompteurPompe(
        Pompe pompe,
        ControlePompeCreationRequest request
    ) {
        pompe.setHeuresFonctionnementActuelles(
            request.getHeuresFonctionnement()
        );
    }

    private boolean texteVide(String texte) {
        return texte == null || texte.isBlank();
    }

    private String nettoyerTexte(String texte) {
        if (texteVide(texte)) {
            return null;
        }

        return texte.trim();
    }
}