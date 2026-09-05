package ma.smartpump.intervention.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.smartpump.intervention.dto.InterventionCreationRequest;
import ma.smartpump.intervention.dto.InterventionResponse;
import ma.smartpump.intervention.dto.InterventionStatutRequest;
import ma.smartpump.intervention.service.InterventionService;
import ma.smartpump.intervention.service.InterventionPdfService;

import java.util.List;

@Path("/interventions")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class InterventionResource {

    @Inject
    private InterventionService interventionService;

    @Inject
    private InterventionPdfService interventionPdfService;

    @POST
    public Response creer(
        InterventionCreationRequest request
    ) {
        InterventionResponse intervention =
            interventionService.creer(request);

        return Response
            .status(Response.Status.CREATED)
            .entity(intervention)
            .build();
    }

    @GET
    public List<InterventionResponse> trouverToutes() {
        return interventionService.trouverToutes();
    }

    @GET
    @Path("/{id}")
    public InterventionResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return interventionService.trouverParId(id);
    }

    @GET
    @Path("/technicien/{technicienId}")
    public List<InterventionResponse> trouverParTechnicien(
        @PathParam("technicienId") Long technicienId
    ) {
        return interventionService
            .trouverParTechnicien(technicienId);
    }

    @GET
    @Path("/pompe/{pompeId}")
    public List<InterventionResponse> trouverParPompe(
        @PathParam("pompeId") Long pompeId
    ) {
        return interventionService
            .trouverParPompe(pompeId);
    }

    @PUT
    @Path("/{id}/statut")
    public InterventionResponse modifierStatut(
        @PathParam("id") Long id,
        InterventionStatutRequest request
    ) {
        return interventionService.modifierStatut(
            id,
            request
        );
    }

    @GET
    @Path("/{id}/rapport-pdf")
    @Produces("application/pdf")
    public Response telechargerRapportPdf(
        @PathParam("id") Long id
    ) {
        byte[] contenuPdf =
            interventionPdfService.genererRapport(id);

        String nomFichier =
            "rapport-intervention-" + id + ".pdf";

        return Response
            .ok(contenuPdf, "application/pdf")
            .header(
                "Content-Disposition",
                "attachment; filename=\"" + nomFichier + "\""
            )
            .header(
                "Content-Length",
                contenuPdf.length
            )
            .build();
    }

    @DELETE
    @Path("/{id}")
    public Response supprimer(
        @PathParam("id") Long id
    ) {
        interventionService.supprimer(id);

        return Response.noContent().build();
    }
}