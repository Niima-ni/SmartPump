package ma.smartpump.utilisateur.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.utilisateur.dto.UtilisateurCreationRequest;
import ma.smartpump.utilisateur.dto.UtilisateurResponse;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.mapper.UtilisateurMapper;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;
import org.mindrot.jbcrypt.BCrypt;

import java.util.List;

@ApplicationScoped
public class UtilisateurService {

    @Inject
    private UtilisateurRepository utilisateurRepository;

    @Inject
    private UtilisateurMapper utilisateurMapper;

    @Transactional
    public UtilisateurResponse creer(
            UtilisateurCreationRequest request
    ) {
        String emailNormalise = request
                .getEmail()
                .trim()
                .toLowerCase();

        if (utilisateurRepository.emailExiste(emailNormalise)) {
            throw new IllegalArgumentException(
                    "Un utilisateur avec cette adresse e-mail existe déjà"
            );
        }

        Utilisateur utilisateur = new Utilisateur();

        utilisateur.setNom(request.getNom().trim());
        utilisateur.setPrenom(request.getPrenom().trim());
        utilisateur.setEmail(emailNormalise);
        utilisateur.setTypeUtilisateur(request.getTypeUtilisateur());
        utilisateur.setActif(true);

        String motDePasseChiffre = BCrypt.hashpw(
                request.getMotDePasse(),
                BCrypt.gensalt(12)
        );

        utilisateur.setMotDePasse(motDePasseChiffre);

        utilisateurRepository.enregistrer(utilisateur);

        return utilisateurMapper.versResponse(utilisateur);
    }

    public List<UtilisateurResponse> lister() {
        return utilisateurRepository
                .rechercherTous()
                .stream()
                .map(utilisateurMapper::versResponse)
                .toList();
    }

    public UtilisateurResponse rechercherParId(Long id) {
        Utilisateur utilisateur = utilisateurRepository
                .rechercherParId(id)
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "Utilisateur introuvable"
                        )
                );

        return utilisateurMapper.versResponse(utilisateur);
    }
}