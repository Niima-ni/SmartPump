package ma.smartpump.utilisateur.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;

public class UtilisateurModificationRequest {

    @NotBlank(message = "Le nom est obligatoire")
    @Size(
        max = 100,
        message = "Le nom ne doit pas dépasser 100 caractères"
    )
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    @Size(
        max = 100,
        message = "Le prénom ne doit pas dépasser 100 caractères"
    )
    private String prenom;

    @NotBlank(message = "L'adresse e-mail est obligatoire")
    @Email(message = "L'adresse e-mail n'est pas valide")
    @Size(
        max = 180,
        message = "L'adresse e-mail est trop longue"
    )
    private String email;

    private TypeUtilisateur typeUtilisateur;

    @Size(
        min = 8,
        max = 72,
        message = "Le mot de passe doit contenir entre 8 et 72 caractères"
    )
    private String motDePasse;

    public UtilisateurModificationRequest() {
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public TypeUtilisateur getTypeUtilisateur() {
        return typeUtilisateur;
    }

    public void setTypeUtilisateur(TypeUtilisateur typeUtilisateur) {
        this.typeUtilisateur = typeUtilisateur;
    }

    public String getMotDePasse() {
        return motDePasse;
    }

    public void setMotDePasse(String motDePasse) {
        this.motDePasse = motDePasse;
    }
}
