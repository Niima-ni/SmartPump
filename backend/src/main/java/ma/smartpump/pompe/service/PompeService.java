package ma.smartpump.pompe.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.pompe.dto.PompeCreationRequest;
import ma.smartpump.pompe.dto.PompeResponse;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.pompe.mapper.PompeMapper;
import ma.smartpump.pompe.repository.PompeRepository;
import ma.smartpump.station.entity.StationPompage;
import ma.smartpump.station.repository.StationRepository;

import java.util.List;

@ApplicationScoped
public class PompeService {

    @Inject
    private PompeRepository pompeRepository;

    @Inject
    private StationRepository stationRepository;

    @Inject
    private PompeMapper pompeMapper;

    public List<PompeResponse> listerToutes() {
        return pompeRepository.trouverToutes()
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
    public void supprimer(Long id) {
        Pompe pompe = obtenirPompe(id);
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