package ma.smartpump.station.resource;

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
import ma.smartpump.station.dto.StationCreationRequest;
import ma.smartpump.station.dto.StationResponse;
import ma.smartpump.station.service.StationService;

import java.util.List;

@Path("/stations")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StationResource {

    @Inject
    private StationService stationService;

    @GET
    public List<StationResponse> listerToutes() {
        return stationService.listerToutes();
    }

    @GET
    @Path("/{id}")
    public StationResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return stationService.trouverParId(id);
    }

    @POST
    public Response creer(
        @Valid StationCreationRequest request
    ) {
        StationResponse station =
            stationService.creer(request);

        return Response
            .status(Response.Status.CREATED)
            .entity(station)
            .build();
    }

    @PUT
    @Path("/{id}")
    public StationResponse modifier(
        @PathParam("id") Long id,
        @Valid StationCreationRequest request
    ) {
        return stationService.modifier(id, request);
    }

    @DELETE
    @Path("/{id}")
    public Response supprimer(
        @PathParam("id") Long id
    ) {
        stationService.supprimer(id);

        return Response
            .noContent()
            .build();
    }
}