package ma.smartpump.intervention.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.intervention.dto.InterventionResponse;
import ma.smartpump.intervention.entity.Intervention;
import ma.smartpump.utilisateur.entity.Utilisateur;

@ApplicationScoped
public class InterventionMapper {

    public InterventionResponse versResponse(
        Intervention intervention
    ) {
        InterventionResponse response =
            new InterventionResponse();

        response.setId(intervention.getId());
        response.setTitre(intervention.getTitre());
        response.setDescription(intervention.getDescription());
        response.setDatePrevue(intervention.getDatePrevue());
        response.setDateDebut(intervention.getDateDebut());
        response.setDateFin(intervention.getDateFin());
        response.setStatut(intervention.getStatut());
        response.setCompteRendu(
            intervention.getCompteRendu()
        );

        response.setDiagnostic(
            intervention.getDiagnostic()
        );
        response.setTravauxRealises(
            intervention.getTravauxRealises()
        );
        response.setOutilsUtilises(
            intervention.getOutilsUtilises()
        );
        response.setPiecesRemplacees(
            intervention.getPiecesRemplacees()
        );
        response.setMesuresAvant(
            intervention.getMesuresAvant()
        );
        response.setMesuresApres(
            intervention.getMesuresApres()
        );
        response.setAnomaliesObservees(
            intervention.getAnomaliesObservees()
        );
        response.setRecommandations(
            intervention.getRecommandations()
        );
        response.setEtatFinalPompe(
            intervention.getEtatFinalPompe()
        );

        response.setDateCreation(
            intervention.getDateCreation()
        );
        response.setDateModification(
            intervention.getDateModification()
        );

        if (intervention.getPompe() != null) {
            response.setPompeId(
                intervention.getPompe().getId()
            );
            response.setNomPompe(
                intervention.getPompe().getNomPompe()
            );
        }

        if (intervention.getTechnicien() != null) {
            Utilisateur technicien =
                intervention.getTechnicien();

            response.setTechnicienId(
                technicien.getId()
            );
            response.setNomTechnicien(
                construireNomComplet(technicien)
            );
        }

        if (intervention.getCreateur() != null) {
            Utilisateur createur =
                intervention.getCreateur();

            response.setCreateurId(createur.getId());
            response.setNomCreateur(
                construireNomComplet(createur)
            );
        }

        return response;
    }

    private String construireNomComplet(
        Utilisateur utilisateur
    ) {
        String prenom = utilisateur.getPrenom() == null
            ? ""
            : utilisateur.getPrenom().trim();

        String nom = utilisateur.getNom() == null
            ? ""
            : utilisateur.getNom().trim();

        return (prenom + " " + nom).trim();
    }
}