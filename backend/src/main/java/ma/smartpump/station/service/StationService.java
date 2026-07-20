package ma.smartpump.station.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.station.dto.StationCreationRequest;
import ma.smartpump.station.dto.StationResponse;
import ma.smartpump.station.entity.StationPompage;
import ma.smartpump.station.mapper.StationMapper;
import ma.smartpump.station.repository.StationRepository;

import java.util.List;

@ApplicationScoped
public class StationService {

    @Inject
    private StationRepository stationRepository;

    @Inject
    private StationMapper stationMapper;

    public List<StationResponse> listerToutes() {
        return stationRepository.trouverToutes()
            .stream()
            .map(stationMapper::versResponse)
            .toList();
    }

    public StationResponse trouverParId(Long id) {
        StationPompage station = obtenirStation(id);
        return stationMapper.versResponse(station);
    }

    @Transactional
    public StationResponse creer(
        StationCreationRequest request
    ) {
        if (
            stationRepository.existeParNom(
                request.getNomStation()
            )
        ) {
            throw new IllegalArgumentException(
                "Une station avec ce nom existe deja"
            );
        }

        StationPompage station =
            stationMapper.versEntity(request);

        stationRepository.enregistrer(station);

        return stationMapper.versResponse(station);
    }

    @Transactional
    public StationResponse modifier(
        Long id,
        StationCreationRequest request
    ) {
        StationPompage station = obtenirStation(id);

        if (
            stationRepository.existeParNomSaufId(
                request.getNomStation(),
                id
            )
        ) {
            throw new IllegalArgumentException(
                "Une autre station avec ce nom existe deja"
            );
        }

        stationMapper.mettreAJour(station, request);

        return stationMapper.versResponse(station);
    }

    @Transactional
    public void supprimer(Long id) {
        StationPompage station = obtenirStation(id);
        stationRepository.supprimer(station);
    }

    private StationPompage obtenirStation(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                "L'identifiant de la station est invalide"
            );
        }

        return stationRepository.trouverParId(id)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Station introuvable avec l'identifiant : "
                        + id
                )
            );
    }
}