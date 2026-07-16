package ma.smartpump.database;

import jakarta.enterprise.context.RequestScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@RequestScoped
@Path("/database")
@Produces(MediaType.APPLICATION_JSON)
public class DatabaseHealthResource {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    @GET
    @Path("/health")
    public Response verifierConnexion() {
        Object baseDeDonnees = entityManager
                .createNativeQuery("SELECT DATABASE()")
                .getSingleResult();

        String resultat = """
                {
                    "status": "UP",
                    "database": "%s",
                    "message": "La connexion MySQL fonctionne"
                }
                """.formatted(baseDeDonnees);

        return Response
                .ok(resultat)
                .type(MediaType.APPLICATION_JSON)
                .build();
    }
}