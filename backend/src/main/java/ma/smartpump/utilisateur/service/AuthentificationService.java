package ma.smartpump.utilisateur.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import ma.smartpump.common.exception.AuthentificationException;
import ma.smartpump.securite.JwtService;
import ma.smartpump.utilisateur.dto.ConnexionRequest;
import ma.smartpump.utilisateur.dto.ConnexionResponse;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.mapper.UtilisateurMapper;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;
import org.mindrot.jbcrypt.BCrypt;

@ApplicationScoped
public class AuthentificationService {

    @Inject
    private UtilisateurRepository utilisateurRepository;

    @Inject
    private UtilisateurMapper utilisateurMapper;

    @Inject
    private JwtService jwtService;

    public ConnexionResponse connecter(ConnexionRequest request) {
        String emailNormalise = request
                .getEmail()
                .trim()
                .toLowerCase();

        Utilisateur utilisateur = utilisateurRepository
                .rechercherParEmail(emailNormalise)
                .orElseThrow(
                        () -> new AuthentificationException(
                                "Adresse e-mail ou mot de passe incorrect"
                        )
                );

        if (!utilisateur.isActif()) {
            throw new AuthentificationException(
                    "Ce compte utilisateur est désactivé"
            );
        }

        boolean motDePasseValide = BCrypt.checkpw(
                request.getMotDePasse(),
                utilisateur.getMotDePasse()
        );

        if (!motDePasseValide) {
            throw new AuthentificationException(
                    "Adresse e-mail ou mot de passe incorrect"
            );
        }

        String token = jwtService.generer(utilisateur);

        return new ConnexionResponse(
                "Connexion reussie",
                utilisateurMapper.versResponse(utilisateur),
                token
        );
    }
}