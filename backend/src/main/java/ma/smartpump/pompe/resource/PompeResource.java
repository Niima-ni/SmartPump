package ma.smartpump.pompe.resource;

import jakarta.inject.Inject;
import jakarta.validation.Valid;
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
import ma.smartpump.pompe.dto.PompeCreationRequest;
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
    public List<PompeResponse> listerToutes() {
        return pompeService.listerToutes();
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