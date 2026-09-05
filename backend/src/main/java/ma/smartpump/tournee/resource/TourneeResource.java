package ma.smartpump.tournee.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.smartpump.tournee.dto.TourneeCreationRequest;
import ma.smartpump.tournee.dto.TourneeResponse;
import ma.smartpump.tournee.dto.TourneeStatutRequest;
import ma.smartpump.tournee.service.TourneeService;
import ma.smartpump.tournee.dto.TourneeAffectationRequest;
import ma.smartpump.tournee.service.TourneePdfService;

import java.net.URI;
import java.util.List;

@Path("/tournees")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class TourneeResource {

    @Inject
    private TourneeService tourneeService;

    @Inject
    private TourneePdfService tourneePdfService;

    @GET
    public List<TourneeResponse> trouverToutes(
        @QueryParam("stationId") Long stationId,
        @QueryParam("responsableId") Long responsableId
    ) {
        if (stationId != null && responsableId != null) {
            throw new jakarta.ws.rs.BadRequestException(
                "Utilisez un seul filtre à la fois"
            );
        }

        if (stationId != null) {
            return tourneeService.trouverParStation(stationId);
        }

        if (responsableId != null) {
            return tourneeService.trouverParResponsable(
                responsableId
            );
        }

        return tourneeService.trouverToutes();
    }

    @GET
    @Path("/mes-tournees")
    public List<TourneeResponse> trouverMesTournees(
        @QueryParam("agentControleId") Long agentControleId
    ) {
        if (agentControleId == null) {
            throw new jakarta.ws.rs.BadRequestException(
                "L'identifiant de l'agent de controle est obligatoire"
            );
        }

        return tourneeService.trouverParAgentControle(
            agentControleId
        );
    }

    @GET
    @Path("/{id}")
    public TourneeResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return tourneeService.trouverParId(id);
    }

    @POST
    public Response creer(TourneeCreationRequest request) {
        TourneeResponse tourneeCreee =
            tourneeService.creer(request);

        return Response
            .created(
                URI.create("/tournees/" + tourneeCreee.getId())
            )
            .entity(tourneeCreee)
            .build();
    }

    @PATCH
    @Path("/{id}/statut")
    public TourneeResponse modifierStatut(
        @PathParam("id") Long id,
        TourneeStatutRequest request
    ) {
        return tourneeService.modifierStatut(id, request);
    }

    @PATCH
    @Path("/{id}/affectation")
    public TourneeResponse affecterAgent(
        @PathParam("id") Long id,
        TourneeAffectationRequest request
    ) {
        return tourneeService.affecterAgent(id, request);
    }

    @GET
    @Path("/{id}/rapport-pdf")
    @Produces("application/pdf")
    public Response telechargerRapportPdf(
        @PathParam("id") Long id
    ) {
        byte[] contenuPdf =
            tourneePdfService.genererRapport(id);

        String nomFichier =
            "rapport-tournee-" + id + ".pdf";

        return Response
            .ok(contenuPdf, "application/pdf")
            .header(
                "Content-Disposition",
                "attachment; filename=\""
                    + nomFichier
                    + "\""
            )
            .header(
                "Content-Length",
                contenuPdf.length
            )
            .build();
    }

    @DELETE
    @Path("/{id}")
    public Response supprimer(@PathParam("id") Long id) {
        tourneeService.supprimer(id);

        return Response.noContent().build();
    }
}