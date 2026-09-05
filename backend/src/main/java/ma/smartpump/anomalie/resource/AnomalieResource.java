package ma.smartpump.anomalie.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import ma.smartpump.anomalie.dto.AnomalieResponse;
import ma.smartpump.anomalie.entity.StatutAnomalie;
import ma.smartpump.anomalie.service.AnomalieService;

import java.util.List;

@Path("/anomalies")
@Produces(MediaType.APPLICATION_JSON)
public class AnomalieResource {

    @Inject
    private AnomalieService anomalieService;

    @GET
    public List<AnomalieResponse> trouverToutes(
        @QueryParam("nonTraitees") boolean nonTraitees
    ) {
        if (nonTraitees) {
            return anomalieService.trouverNonTraitees();
        }

        return anomalieService.trouverToutes();
    }

    @GET
    @Path("/{id}")
    public AnomalieResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return anomalieService.trouverParId(id);
    }

    @PATCH
    @Path("/{id}/statut/{statut}")
    public AnomalieResponse changerStatut(
        @PathParam("id") Long id,
        @PathParam("statut") StatutAnomalie statut
    ) {
        return anomalieService.changerStatut(
            id,
            statut
        );
    }
}