package ma.smartpump.utilisateur.mapper;

import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.utilisateur.dto.UtilisateurResponse;
import ma.smartpump.utilisateur.entity.Utilisateur;

@ApplicationScoped
public class UtilisateurMapper {

    public UtilisateurResponse versResponse(Utilisateur utilisateur) {
        UtilisateurResponse response = new UtilisateurResponse();

        response.setId(utilisateur.getId());
        response.setNom(utilisateur.getNom());
        response.setPrenom(utilisateur.getPrenom());
        response.setEmail(utilisateur.getEmail());
        response.setTypeUtilisateur(utilisateur.getTypeUtilisateur());
        response.setActif(utilisateur.isActif());
        response.setDateCreation(utilisateur.getDateCreation());
        response.setDateModification(utilisateur.getDateModification());

        return response;
    }
}