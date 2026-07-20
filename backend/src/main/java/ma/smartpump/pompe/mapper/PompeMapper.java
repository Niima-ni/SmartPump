package ma.smartpump.pompe.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.pompe.dto.PompeCreationRequest;
import ma.smartpump.pompe.dto.PompeResponse;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.station.entity.StationPompage;

@ApplicationScoped
public class PompeMapper {

    public Pompe versEntity(
        PompeCreationRequest request,
        StationPompage station
    ) {
        Pompe pompe = new Pompe();
        mettreAJour(pompe, request, station);
        return pompe;
    }

    public void mettreAJour(
        Pompe pompe,
        PompeCreationRequest request,
        StationPompage station
    ) {
        pompe.setNumeroPompe(
            request.getNumeroPompe().trim()
        );

        pompe.setNomPompe(
            request.getNomPompe().trim()
        );

        pompe.setMarque(
            request.getMarque().trim()
        );

        pompe.setModele(
            request.getModele().trim()
        );

        pompe.setDateInstallation(
            request.getDateInstallation()
        );

        pompe.setEtatPompe(
            request.getEtatPompe()
        );

        pompe.setDureeFonctionnement(
            request.getDureeFonctionnement()
        );

        pompe.setDebit(
            request.getDebit()
        );

        pompe.setStation(station);
    }

    public PompeResponse versResponse(Pompe pompe) {
        PompeResponse response = new PompeResponse();

        response.setId(pompe.getId());
        response.setNumeroPompe(pompe.getNumeroPompe());
        response.setNomPompe(pompe.getNomPompe());
        response.setMarque(pompe.getMarque());
        response.setModele(pompe.getModele());

        response.setDateInstallation(
            pompe.getDateInstallation()
        );

        response.setEtatPompe(pompe.getEtatPompe());

        response.setDureeFonctionnement(
            pompe.getDureeFonctionnement()
        );

        response.setDebit(pompe.getDebit());
        response.setStationId(pompe.getStation().getId());

        response.setNomStation(
            pompe.getStation().getNomStation()
        );

        return response;
    }
}