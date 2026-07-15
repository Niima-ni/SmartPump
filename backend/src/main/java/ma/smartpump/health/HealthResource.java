package ma.smartpump.health;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/health")
@Produces(MediaType.APPLICATION_JSON)
public class HealthResource {

    @GET
    public Response verifierEtat() {
        String resultat = """
                {
                    "status": "UP",
                    "application": "SmartPump",
                    "message": "Le backend Jakarta EE fonctionne"
                }
                """;

        return Response
                .ok(resultat)
                .type(MediaType.APPLICATION_JSON)
                .build();
    }
}