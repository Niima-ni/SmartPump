package ma.smartpump.controle.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.smartpump.controle.dto.ControlePompeCreationRequest;
import ma.smartpump.controle.dto.ControlePompeResponse;
import ma.smartpump.controle.service.ControlePompeService;

import java.net.URI;
import java.util.List;

@Path("/controles-pompes")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ControlePompeResource {

    @Inject
    private ControlePompeService controleService;

    @GET
    public List<ControlePompeResponse> trouverTous(
        @QueryParam("tourneeId") Long tourneeId
    ) {
        if (tourneeId != null) {
            return controleService.trouverParTournee(tourneeId);
        }

        return controleService.trouverTous();
    }

    @GET
    @Path("/{id}")
    public ControlePompeResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return controleService.trouverParId(id);
    }

    @POST
    public Response creer(
        ControlePompeCreationRequest request
    ) {
        ControlePompeResponse controleCree =
            controleService.creer(request);

        return Response
            .created(
                URI.create(
                    "/controles-pompes/"
                        + controleCree.getId()
                )
            )
            .entity(controleCree)
            .build();
    }
}