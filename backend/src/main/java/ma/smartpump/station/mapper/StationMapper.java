package ma.smartpump.station.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.station.dto.StationCreationRequest;
import ma.smartpump.station.dto.StationResponse;
import ma.smartpump.station.entity.StationPompage;

@ApplicationScoped
public class StationMapper {

    public StationPompage versEntity(
        StationCreationRequest request
    ) {
        StationPompage station = new StationPompage();
        mettreAJour(station, request);
        return station;
    }

    public void mettreAJour(
        StationPompage station,
        StationCreationRequest request
    ) {
        station.setNomStation(request.getNomStation().trim());
        station.setLocalisation(request.getLocalisation().trim());
        station.setCapacite(request.getCapacite());
        station.setEtatStation(request.getEtatStation());
    }

    public StationResponse versResponse(
        StationPompage station
    ) {
        StationResponse response = new StationResponse();

        response.setId(station.getId());
        response.setNomStation(station.getNomStation());
        response.setLocalisation(station.getLocalisation());
        response.setCapacite(station.getCapacite());
        response.setEtatStation(station.getEtatStation());

        return response;
    }
}