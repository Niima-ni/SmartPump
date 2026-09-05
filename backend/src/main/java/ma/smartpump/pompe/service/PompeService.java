package ma.smartpump.pompe.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.pompe.dto.PompeCreationRequest;
import ma.smartpump.pompe.dto.PompeRemplacementRequest;
import ma.smartpump.pompe.dto.PompeResponse;
import ma.smartpump.pompe.entity.EtatPompe;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.pompe.mapper.PompeMapper;
import ma.smartpump.pompe.repository.PompeRepository;
import ma.smartpump.station.entity.StationPompage;
import ma.smartpump.station.repository.StationRepository;
import ma.smartpump.anomalie.repository.AnomalieRepository;
import ma.smartpump.notification.service.NotificationService;

import java.time.LocalDate;
import java.util.List;

@ApplicationScoped
public class PompeService {

    @Inject
    private PompeRepository pompeRepository;

    @Inject
    private StationRepository stationRepository;

    @Inject
    private PompeMapper pompeMapper;

    @Inject
    private PompePhotoService pompePhotoService;

    @Inject
    private AnomalieRepository anomalieRepository;

    @Inject
    private NotificationService notificationService;

    public List<PompeResponse> lister(
        Long stationId,
        boolean activesSeulement
    ) {
        List<Pompe> pompes;

        if (stationId == null) {
            pompes = activesSeulement
                ? pompeRepository.trouverToutesActives()
                : pompeRepository.trouverToutes();
        } else {
            if (stationId <= 0) {
                throw new IllegalArgumentException(
                    "L'identifiant de la station est invalide"
                );
            }

            obtenirStation(stationId);

            pompes = activesSeulement
                ? pompeRepository.trouverActivesParStationId(stationId)
                : pompeRepository.trouverParStationId(stationId);
        }

        return pompes
            .stream()
            .map(pompeMapper::versResponse)
            .toList();
    }

    public PompeResponse trouverParId(Long id) {
        Pompe pompe = obtenirPompe(id);
        return pompeMapper.versResponse(pompe);
    }

    @Transactional
    public PompeResponse creer(
        PompeCreationRequest request
    ) {
        if (
            pompeRepository.existeParNumero(
                request.getNumeroPompe()
            )
        ) {
            throw new IllegalArgumentException(
                "Une pompe avec ce numero existe deja"
            );
        }

        StationPompage station =
            obtenirStation(request.getStationId());

        Pompe pompe = pompeMapper.versEntity(
            request,
            station
        );

        pompeRepository.enregistrer(pompe);

        return pompeMapper.versResponse(pompe);
    }

    @Transactional
    public PompeResponse modifier(
        Long id,
        PompeCreationRequest request
    ) {
        Pompe pompe = obtenirPompe(id);

        if (
            pompeRepository.existeParNumeroSaufId(
                request.getNumeroPompe(),
                id
            )
        ) {
            throw new IllegalArgumentException(
                "Une autre pompe avec ce numero existe deja"
            );
        }

        StationPompage station =
            obtenirStation(request.getStationId());

        pompeMapper.mettreAJour(
            pompe,
            request,
            station
        );

        return pompeMapper.versResponse(pompe);
    }

    @Transactional
    public PompeResponse remplacer(
        Long anciennePompeId,
        PompeRemplacementRequest request
    ) {
        Pompe anciennePompe =
            obtenirPompe(anciennePompeId);

        if (
            anciennePompe.getEtatPompe()
                == EtatPompe.REMPLACEE
        ) {
            throw new IllegalArgumentException(
                "Cette pompe a déjà été remplacée"
            );
        }

        if (
            anciennePompe.getEtatPompe()
                != EtatPompe.A_SURVEILLER
            && anciennePompe.getEtatPompe()
                != EtatPompe.HORS_SERVICE
        ) {
            throw new IllegalArgumentException(
                "Seule une pompe à surveiller ou hors service "
                    + "peut être remplacée"
            );
        }

        PompeCreationRequest nouvelleRequest =
            request.getNouvellePompe();

        if (
            pompeRepository.existeParNumero(
                nouvelleRequest.getNumeroPompe()
            )
        ) {
            throw new IllegalArgumentException(
                "Une pompe avec ce numéro existe déjà"
            );
        }

        if (
            !anciennePompe.getStation().getId()
                .equals(nouvelleRequest.getStationId())
        ) {
            throw new IllegalArgumentException(
                "La nouvelle pompe doit appartenir à la même station"
            );
        }

        StationPompage station =
            anciennePompe.getStation();

        Pompe nouvellePompe =
            pompeMapper.versEntity(
                nouvelleRequest,
                station
            );

        nouvellePompe.setEtatPompe(
            EtatPompe.FONCTIONNELLE
        );

        nouvellePompe.setHeuresFonctionnementActuelles(
            0.0
        );

        pompeRepository.enregistrer(nouvellePompe);

        anciennePompe.setEtatPompe(
            EtatPompe.REMPLACEE
        );

        anciennePompe.setDateRetrait(
            LocalDate.now()
        );

        anciennePompe.setMotifRemplacement(
            request.getMotifRemplacement().trim()
        );

        anciennePompe.setRemplaceePar(
            nouvellePompe
        );

        anomalieRepository.traiterNonTraiteesPourPompe(
            anciennePompe.getId()
        );

        notificationService.supprimerPourPompe(
            anciennePompe.getId()
        );

        return pompeMapper.versResponse(
            nouvellePompe
        );
    }

    @Transactional
    public PompeResponse enregistrerPhoto(
        Long id,
        byte[] contenu,
        String typeContenu
    ) {
        Pompe pompe = obtenirPompe(id);

        String anciennePhoto = pompe.getPhotoNom();

        String nouveauNom = pompePhotoService.enregistrer(
            contenu,
            typeContenu
        );

        pompe.setPhotoNom(nouveauNom);

        if (anciennePhoto != null) {
            pompePhotoService.supprimerSiExiste(
                anciennePhoto
            );
        }

        return pompeMapper.versResponse(pompe);
    }

    public byte[] lirePhoto(Long id) {
        Pompe pompe = obtenirPompe(id);
        return pompePhotoService.lire(pompe.getPhotoNom());
    }

    public String obtenirTypePhoto(Long id) {
        Pompe pompe = obtenirPompe(id);

        return pompePhotoService.obtenirTypeContenu(
            pompe.getPhotoNom()
        );
    }

    @Transactional
    public void supprimer(Long id) {
        Pompe pompe = obtenirPompe(id);

        notificationService.supprimerPourPompe(id);

        pompePhotoService.supprimerSiExiste(
            pompe.getPhotoNom()
        );

        pompeRepository.supprimer(pompe);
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

    private StationPompage obtenirStation(Long stationId) {
        if (stationId == null || stationId <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant de la station est invalide"
            );
        }

        return stationRepository.trouverParId(stationId)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Station introuvable avec l'identifiant : "
                        + stationId
                )
            );
    }
}