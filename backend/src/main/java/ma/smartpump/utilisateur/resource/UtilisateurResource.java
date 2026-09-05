package ma.smartpump.utilisateur.resource;

import jakarta.enterprise.context.RequestScoped;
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
import ma.smartpump.utilisateur.dto.UtilisateurCreationRequest;
import ma.smartpump.utilisateur.dto.UtilisateurModificationRequest;
import ma.smartpump.utilisateur.dto.UtilisateurResponse;
import ma.smartpump.utilisateur.service.UtilisateurService;

import java.net.URI;
import java.util.List;

@RequestScoped
@Path("/utilisateurs")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class UtilisateurResource {

    @Inject
    private UtilisateurService utilisateurService;

    @POST
    public Response creer(
            @Valid UtilisateurCreationRequest request
    ) {
        UtilisateurResponse utilisateur = utilisateurService.creer(request);

        URI emplacement = URI.create(
                "/smartpump/api/utilisateurs/" + utilisateur.getId()
        );

        return Response
                .created(emplacement)
                .entity(utilisateur)
                .build();
    }

    @GET
    public List<UtilisateurResponse> lister() {
        return utilisateurService.lister();
    }

    @GET
    @Path("/{id}")
    public UtilisateurResponse rechercherParId(
            @PathParam("id") Long id
    ) {
        return utilisateurService.rechercherParId(id);
    }

    @PUT
    @Path("/{id}")
    public UtilisateurResponse modifier(
        @PathParam("id") Long id,
        @Valid UtilisateurModificationRequest request
    ) {
        return utilisateurService.modifier(id, request);
    }

    @DELETE
    @Path("/{id}")
    public Response supprimerUtilisateur(
        @PathParam("id") Long id
    ) {
        utilisateurService.supprimerUtilisateur(id);

        return Response.noContent().build();
    }
}