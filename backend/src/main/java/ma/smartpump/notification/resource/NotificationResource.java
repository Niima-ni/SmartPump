package ma.smartpump.notification.resource;

import java.util.List;
import java.util.Map;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import ma.smartpump.notification.dto.NotificationResponse;
import ma.smartpump.notification.service.AvertissementDateService;
import ma.smartpump.notification.service.AvertissementPompeService;
import ma.smartpump.notification.service.NotificationService;

@RequestScoped
@Path("/notifications")
@Produces(MediaType.APPLICATION_JSON)
public class NotificationResource {

    @Inject
    private NotificationService notificationService;

    @Inject
    private AvertissementPompeService avertissementPompeService;

    @Inject
    private AvertissementDateService avertissementDateService;

    @GET
    @Path("/utilisateur/{utilisateurId}")
    public List<NotificationResponse> lister(
        @PathParam("utilisateurId") Long utilisateurId
    ) {
        return notificationService.listerParUtilisateur(
            utilisateurId
        );
    }

    @GET
    @Path("/utilisateur/{utilisateurId}/non-lues/count")
    public Map<String, Long> compterNonLues(
        @PathParam("utilisateurId") Long utilisateurId
    ) {
        return Map.of(
            "nombre",
            notificationService.compterNonLues(utilisateurId)
        );
    }

    @PATCH
    @Path("/{notificationId}/lire")
    public NotificationResponse marquerCommeLue(
        @PathParam("notificationId") Long notificationId,
        @QueryParam("utilisateurId") Long utilisateurId
    ) {
        return notificationService.marquerCommeLue(
            notificationId,
            utilisateurId
        );
    }

    @PATCH
    @Path("/utilisateur/{utilisateurId}/tout-lire")
    public Map<String, Integer> toutLire(
        @PathParam("utilisateurId") Long utilisateurId
    ) {
        return Map.of(
            "nombreModifie",
            notificationService.marquerToutesCommeLues(
                utilisateurId
            )
        );
    }

    @PATCH
    @Path("/verifier-avertissements-pompes")
    public Map<String, Integer> verifierPompes() {
        return Map.of(
            "nombreCree",
            avertissementPompeService.verifierToutesLesPompes()
        );
    }

    @PATCH
    @Path("/verifier-avertissements-dates")
    public Map<String, Integer> verifierDates() {
        return Map.of(
            "nombreCree",
            avertissementDateService.verifierToutesLesDates()
        );
    }
}