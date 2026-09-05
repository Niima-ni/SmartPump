package ma.smartpump.releve.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.pompe.entity.Pompe;
import ma.smartpump.releve.dto.ReleveJournalierCreationRequest;
import ma.smartpump.releve.dto.ReleveJournalierResponse;
import ma.smartpump.releve.entity.NiveauCosPhi;
import ma.smartpump.releve.entity.ReleveJournalierPompe;
import ma.smartpump.tournee.entity.Tournee;
import ma.smartpump.utilisateur.entity.Utilisateur;

import java.math.BigDecimal;

@ApplicationScoped
public class ReleveJournalierMapper {

    private static final BigDecimal SEUIL_NORMAL =
        new BigDecimal("0.900");

    private static final BigDecimal SEUIL_SURVEILLANCE =
        new BigDecimal("0.800");

    public ReleveJournalierPompe versEntity(
        ReleveJournalierCreationRequest request,
        Pompe pompe,
        Tournee tournee,
        Utilisateur agentControle
    ) {
        ReleveJournalierPompe releve =
            new ReleveJournalierPompe();

        mettreAJour(
            releve,
            request,
            pompe,
            tournee,
            agentControle
        );

        return releve;
    }

    public void mettreAJour(
        ReleveJournalierPompe releve,
        ReleveJournalierCreationRequest request,
        Pompe pompe,
        Tournee tournee,
        Utilisateur agentControle
    ) {
        BigDecimal tempsMarche =
            request.getIndexJourActuel().subtract(
                request.getIndexJourPrecedent()
            );

        releve.setDateReleve(request.getDateReleve());

        releve.setIndexJourPrecedent(
            request.getIndexJourPrecedent()
        );

        releve.setIndexJourActuel(
            request.getIndexJourActuel()
        );

        releve.setTempsMarche(tempsMarche);
        releve.setCosPhi(request.getCosPhi());

        releve.setNiveauCosPhi(
            determinerNiveauCosPhi(request.getCosPhi())
        );

        releve.setObservation(
            nettoyerObservation(request.getObservation())
        );

        releve.setPompe(pompe);
        releve.setTournee(tournee);
        releve.setAgentControle(agentControle);
    }

    public ReleveJournalierResponse versResponse(
        ReleveJournalierPompe releve
    ) {
        ReleveJournalierResponse response =
            new ReleveJournalierResponse();

        response.setId(releve.getId());
        response.setDateReleve(releve.getDateReleve());

        response.setIndexJourPrecedent(
            releve.getIndexJourPrecedent()
        );

        response.setIndexJourActuel(
            releve.getIndexJourActuel()
        );

        response.setTempsMarche(releve.getTempsMarche());
        response.setCosPhi(releve.getCosPhi());

        response.setNiveauCosPhi(
            releve.getNiveauCosPhi()
        );

        response.setObservation(releve.getObservation());

        Pompe pompe = releve.getPompe();

        response.setPompeId(pompe.getId());
        response.setNumeroPompe(pompe.getNumeroPompe());
        response.setNomPompe(pompe.getNomPompe());

        response.setStationId(
            pompe.getStation().getId()
        );

        response.setNomStation(
            pompe.getStation().getNomStation()
        );

        Tournee tournee = releve.getTournee();

        response.setTourneeId(tournee.getId());
        response.setTitreTournee(tournee.getTitre());

        Utilisateur agentControle =
            releve.getAgentControle();

        response.setAgentControleId(
            agentControle.getId()
        );

        response.setNomAgentControle(
            agentControle.getNom()
        );

        response.setPrenomAgentControle(
            agentControle.getPrenom()
        );

        response.setDateCreation(
            releve.getDateCreation()
        );

        response.setDateModification(
            releve.getDateModification()
        );

        return response;
    }

    public NiveauCosPhi determinerNiveauCosPhi(
        BigDecimal cosPhi
    ) {
        if (cosPhi.compareTo(SEUIL_NORMAL) >= 0) {
            return NiveauCosPhi.NORMAL;
        }

        if (
            cosPhi.compareTo(SEUIL_SURVEILLANCE) >= 0
        ) {
            return NiveauCosPhi.A_SURVEILLER;
        }

        return NiveauCosPhi.CRITIQUE;
    }

    private String nettoyerObservation(
        String observation
    ) {
        if (observation == null) {
            return null;
        }

        String observationNettoyee =
            observation.trim();

        return observationNettoyee.isEmpty()
            ? null
            : observationNettoyee;
    }
}