package ma.smartpump.utilisateur.resource;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import ma.smartpump.utilisateur.dto.ConnexionRequest;
import ma.smartpump.utilisateur.dto.ConnexionResponse;
import ma.smartpump.utilisateur.service.AuthentificationService;

@RequestScoped
@Path("/auth")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AuthentificationResource {

    @Inject
    private AuthentificationService authentificationService;

    @POST
    @Path("/login")
    public ConnexionResponse connecter(
            @Valid ConnexionRequest request
    ) {
        return authentificationService.connecter(request);
    }
}