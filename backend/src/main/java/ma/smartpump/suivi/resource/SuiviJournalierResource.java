package ma.smartpump.suivi.resource;

import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.smartpump.suivi.dto.SuiviJournalierCreationRequest;
import ma.smartpump.suivi.dto.SuiviJournalierResponse;
import ma.smartpump.suivi.dto.SuiviValidationRequest;
import ma.smartpump.suivi.service.SuiviJournalierService;

import java.net.URI;
import java.util.List;

@Path("/suivis-journaliers")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SuiviJournalierResource {

    @Inject
    private SuiviJournalierService suiviService;

    @GET
    public List<SuiviJournalierResponse> trouverTous() {
        return suiviService.trouverTous();
    }

    @GET
    @Path("/{id}")
    public SuiviJournalierResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return suiviService.trouverParId(id);
    }

    @GET
    @Path("/tournee/{tourneeId}")
    public SuiviJournalierResponse trouverParTournee(
        @PathParam("tourneeId") Long tourneeId
    ) {
        return suiviService.trouverParTournee(tourneeId);
    }

    @GET
    @Path("/station/{stationId}")
    public List<SuiviJournalierResponse> trouverParStation(
        @PathParam("stationId") Long stationId
    ) {
        return suiviService.trouverParStation(stationId);
    }

    @POST
    public Response creer(
        @Valid SuiviJournalierCreationRequest request
    ) {
        SuiviJournalierResponse suiviCree =
            suiviService.creer(request);

        URI emplacement = URI.create(
            "/suivis-journaliers/" + suiviCree.getId()
        );

        return Response
            .created(emplacement)
            .entity(suiviCree)
            .build();
    }

    @PUT
    @Path("/{id}/validation")
    public SuiviJournalierResponse valider(
        @PathParam("id") Long id,
        @Valid SuiviValidationRequest request
    ) {
        return suiviService.valider(id, request);
    }
}