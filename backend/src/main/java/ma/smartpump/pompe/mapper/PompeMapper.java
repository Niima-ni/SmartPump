package ma.smartpump.pompe.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.pompe.dto.PompeCreationRequest;
import ma.smartpump.pompe.dto.PompeResponse;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.station.entity.StationPompage;

@ApplicationScoped
public class PompeMapper {

    private static final double POURCENTAGE_PREVENTIF =
        0.90;

    public Pompe versEntity(
        PompeCreationRequest request,
        StationPompage station
    ) {
        Pompe pompe = new Pompe();

        mettreAJour(
            pompe,
            request,
            station
        );

        pompe.setHeuresFonctionnementActuelles(0.0);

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

        pompe.setTypePompe(
            request.getTypePompe().trim()
        );

        pompe.setDateInstallation(
            request.getDateInstallation()
        );

        pompe.setEtatPompe(
            request.getEtatPompe()
        );

        pompe.setDureeMaximaleHeures(
            request.getDureeMaximaleHeures()
        );

        double seuilPreventif =
            request.getDureeMaximaleHeures()
                * POURCENTAGE_PREVENTIF;

        pompe.setSeuilPreventifHeures(
            seuilPreventif
        );

        pompe.setDebitNominal(
            request.getDebitNominal()
        );

        pompe.setFrequenceMaintenanceJours(
            request.getFrequenceMaintenanceJours()
        );

        pompe.setStation(station);
    }

    public PompeResponse versResponse(
        Pompe pompe
    ) {
        PompeResponse response =
            new PompeResponse();

        response.setId(pompe.getId());

        response.setNumeroPompe(
            pompe.getNumeroPompe()
        );

        response.setNomPompe(
            pompe.getNomPompe()
        );

        response.setMarque(
            pompe.getMarque()
        );

        response.setModele(
            pompe.getModele()
        );

        response.setTypePompe(
            pompe.getTypePompe()
        );

        response.setDateInstallation(
            pompe.getDateInstallation()
        );

        response.setEtatPompe(
            pompe.getEtatPompe()
        );

        response.setDureeMaximaleHeures(
            pompe.getDureeMaximaleHeures()
        );

        response.setSeuilPreventifHeures(
            pompe.getSeuilPreventifHeures()
        );

        response.setHeuresFonctionnementActuelles(
            pompe.getHeuresFonctionnementActuelles()
        );

        response.setDebitNominal(
            pompe.getDebitNominal()
        );

        response.setFrequenceMaintenanceJours(
            pompe.getFrequenceMaintenanceJours()
        );

        if (pompe.getPhotoNom() != null) {
            response.setPhotoUrl(
                "/smartpump/api/pompes/"
                    + pompe.getId()
                    + "/photo"
            );
        }

        response.setStationId(
            pompe.getStation().getId()
        );

        response.setNomStation(
            pompe.getStation().getNomStation()
        );

        response.setDateRetrait(
            pompe.getDateRetrait()
        );

        response.setMotifRemplacement(
            pompe.getMotifRemplacement()
        );

        if (pompe.getRemplaceePar() != null) {
            response.setRemplaceeParId(
                pompe.getRemplaceePar().getId()
            );

            response.setRemplaceeParNumero(
                pompe.getRemplaceePar().getNumeroPompe()
            );
        }

        return response;
    }
}