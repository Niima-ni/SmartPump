package ma.smartpump.utilisateur.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import ma.smartpump.utilisateur.dto.UtilisateurCreationRequest;
import ma.smartpump.utilisateur.dto.UtilisateurModificationRequest;
import ma.smartpump.utilisateur.dto.UtilisateurResponse;
import ma.smartpump.utilisateur.entity.Utilisateur;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.mapper.UtilisateurMapper;
import ma.smartpump.utilisateur.repository.UtilisateurRepository;
import org.mindrot.jbcrypt.BCrypt;

import java.util.List;

@ApplicationScoped
public class UtilisateurService {

    private static final String EMAIL_RESPONSABLE_PROTEGE =
        "responsable@smartpump.local";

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

    @Transactional
    public UtilisateurResponse modifier(
        Long id,
        UtilisateurModificationRequest request
    ) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                "Identifiant utilisateur invalide"
            );
        }

        Utilisateur utilisateur = utilisateurRepository
            .rechercherParId(id)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Utilisateur introuvable"
                )
            );

        boolean administrateurProtege =
            utilisateur.getTypeUtilisateur()
                == TypeUtilisateur.ADMINISTRATEUR;
        boolean responsableProtege =
            EMAIL_RESPONSABLE_PROTEGE.equalsIgnoreCase(
                utilisateur.getEmail()
            );
        TypeUtilisateur typeDemande =
            request.getTypeUtilisateur() == null
                ? utilisateur.getTypeUtilisateur()
                : request.getTypeUtilisateur();

        if (
            administrateurProtege
            && typeDemande != TypeUtilisateur.ADMINISTRATEUR
        ) {
            throw new IllegalArgumentException(
                "Le role d'un administrateur protege ne peut pas etre modifie"
            );
        }

        if (
            responsableProtege
            && (
                typeDemande
                    != TypeUtilisateur.RESPONSABLE_MAINTENANCE
                || !EMAIL_RESPONSABLE_PROTEGE.equalsIgnoreCase(
                    request.getEmail().trim()
                )
            )
        ) {
            throw new IllegalArgumentException(
                "L'identite du responsable principal est protegee"
            );
        }

        String emailNormalise = request
            .getEmail()
            .trim()
            .toLowerCase();

        if (
            utilisateurRepository
                .emailExistePourAutreUtilisateur(
                    emailNormalise,
                    id
                )
        ) {
            throw new IllegalArgumentException(
                "Un utilisateur avec cette adresse "
                    + "e-mail existe deja"
            );
        }

        utilisateur.setNom(request.getNom().trim());
        utilisateur.setPrenom(request.getPrenom().trim());
        utilisateur.setEmail(emailNormalise);
        utilisateur.setTypeUtilisateur(typeDemande);

        if (
            request.getMotDePasse() != null
            && !request.getMotDePasse().isBlank()
        ) {
            utilisateur.setMotDePasse(
                BCrypt.hashpw(
                    request.getMotDePasse(),
                    BCrypt.gensalt(12)
                )
            );
        }

        return utilisateurMapper.versResponse(utilisateur);
    }

    @Transactional
    public void supprimerUtilisateur(Long id) {
        Utilisateur utilisateur = utilisateurRepository
            .rechercherParId(id)
            .orElseThrow(
                () -> new IllegalArgumentException(
                    "Utilisateur introuvable"
                )
            );

        if (utilisateur.getTypeUtilisateur()
                == TypeUtilisateur.ADMINISTRATEUR) {
            throw new IllegalArgumentException(
                "Un compte administrateur ne peut pas etre supprime"
            );
        }

        if (EMAIL_RESPONSABLE_PROTEGE.equalsIgnoreCase(
                utilisateur.getEmail())) {
            throw new IllegalArgumentException(
                "Le responsable principal ne peut pas etre supprime"
            );
        }

        if (!utilisateur.isActif()) {
            return;
        }

        /*
         * Suppression logique : le compte disparaît des listes,
         * mais son historique reste conservé.
         */
        utilisateur.setActif(false);
    }
}
