package ma.smartpump.releve.resource;

import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.smartpump.releve.dto.ReleveJournalierCreationRequest;
import ma.smartpump.releve.dto.ReleveJournalierResponse;
import ma.smartpump.releve.service.ReleveJournalierService;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Path("/releves-journaliers")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ReleveJournalierResource {

    @Inject
    private ReleveJournalierService releveService;

    @GET
    public List<ReleveJournalierResponse> listerTous() {
        return releveService.listerTous();
    }

    @GET
    @Path("/{id}")
    public ReleveJournalierResponse trouverParId(
        @PathParam("id") Long id
    ) {
        return releveService.trouverParId(id);
    }

    @GET
    @Path("/pompe/{pompeId}")
    public List<ReleveJournalierResponse> listerParPompe(
        @PathParam("pompeId") Long pompeId
    ) {
        return releveService.listerParPompe(pompeId);
    }

    @GET
    @Path("/pompe/{pompeId}/dernier-index")
    public Response trouverDernierIndex(
        @PathParam("pompeId") Long pompeId,
        @QueryParam("avantDate") String avantDateTexte
    ) {
        if (
            avantDateTexte == null
                || avantDateTexte.isBlank()
        ) {
            return Response
                .status(Response.Status.BAD_REQUEST)
                .entity(
                    Map.of(
                        "message",
                        "Le parametre avantDate est obligatoire"
                    )
                )
                .build();
        }

        final LocalDate avantDate;

        try {
            avantDate = LocalDate.parse(avantDateTexte);
        } catch (DateTimeParseException exception) {
            return Response
                .status(Response.Status.BAD_REQUEST)
                .entity(
                    Map.of(
                        "message",
                        "La date doit respecter le format AAAA-MM-JJ"
                    )
                )
                .build();
        }

        Optional<BigDecimal> dernierIndex =
            releveService.trouverDernierIndex(
                pompeId,
                avantDate
            );

        if (dernierIndex.isEmpty()) {
            return Response.noContent().build();
        }

        return Response
            .ok(
                Map.of(
                    "dernierIndex",
                    dernierIndex.get()
                )
            )
            .build();
    }

    @POST
    public Response creer(
        @Valid ReleveJournalierCreationRequest request
    ) {
        ReleveJournalierResponse releve =
            releveService.creer(request);

        return Response
            .status(Response.Status.CREATED)
            .entity(releve)
            .build();
    }

    @DELETE
    @Path("/{id}")
    public Response supprimer(
        @PathParam("id") Long id
    ) {
        releveService.supprimer(id);

        return Response
            .noContent()
            .build();
    }
}