package ma.smartpump.pompe.resource;

import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.smartpump.pompe.dto.PompeCreationRequest;
import ma.smartpump.pompe.dto.PompeRemplacementRequest;
import ma.smartpump.pompe.dto.PompeResponse;
import ma.smartpump.pompe.service.PompeService;

import java.util.List;

@Path("/pompes")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PompeResource {

    @Inject
    private PompeService pompeService;

    @GET
    public List<PompeResponse> lister(
        @QueryParam("stationId") Long stationId,
        @QueryParam("activesSeulement") boolean activesSeulement
    ) {
        return pompeService.lister(stationId, activesSeulement);
    }

    @GET
    @Path("/{id}")
    public PompeResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return pompeService.trouverParId(id);
    }

    @POST
    public Response creer(
        @Valid PompeCreationRequest request
    ) {
        PompeResponse pompe =
            pompeService.creer(request);

        return Response
            .status(Response.Status.CREATED)
            .entity(pompe)
            .build();
    }

    @PUT
    @Path("/{id}")
    public PompeResponse modifier(
        @PathParam("id") Long id,
        @Valid PompeCreationRequest request
    ) {
        return pompeService.modifier(id, request);
    }

    @POST
    @Path("/{id}/photo")
    @Consumes({
        "image/jpeg",
        "image/png",
        "image/webp"
    })
    public PompeResponse ajouterPhoto(
        @PathParam("id") Long id,
        byte[] contenu,
        @HeaderParam("Content-Type") String typeContenu
    ) {
        return pompeService.enregistrerPhoto(
            id,
            contenu,
            typeContenu
        );
    }

    @GET
    @Path("/{id}/photo")
    @Produces({
        "image/jpeg",
        "image/png",
        "image/webp"
    })
    public Response afficherPhoto(
        @PathParam("id") Long id
    ) {
        byte[] contenu = pompeService.lirePhoto(id);
        String typeContenu =
            pompeService.obtenirTypePhoto(id);

        return Response
            .ok(contenu)
            .type(typeContenu)
            .build();
    }

    @POST
    @Path("/{id}/remplacement")
    public PompeResponse remplacer(
        @PathParam("id") Long id,
        @Valid PompeRemplacementRequest request
    ) {
        return pompeService.remplacer(id, request);
    }

    @DELETE
    @Path("/{id}")
    public Response supprimer(
        @PathParam("id") Long id
    ) {
        pompeService.supprimer(id);

        return Response
            .noContent()
            .build();
    }
}