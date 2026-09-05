package ma.smartpump.utilisateur.repository;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import ma.smartpump.utilisateur.entity.TypeUtilisateur;
import ma.smartpump.utilisateur.entity.Utilisateur;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class UtilisateurRepository {

    @PersistenceContext(unitName = "SmartPumpPU")
    private EntityManager entityManager;

    public void enregistrer(Utilisateur utilisateur) {
        entityManager.persist(utilisateur);
    }

    public List<Utilisateur> rechercherTous() {
        return entityManager
                .createQuery(
                        "SELECT u FROM Utilisateur u ORDER BY u.dateCreation DESC",
                        Utilisateur.class
                )
                .getResultList();
    }

    public Optional<Utilisateur> rechercherParId(Long id) {
        return Optional.ofNullable(
                entityManager.find(Utilisateur.class, id)
        );
    }

    public Optional<Utilisateur> rechercherParEmail(String email) {
        return entityManager
                .createQuery(
                        "SELECT u FROM Utilisateur u WHERE LOWER(u.email) = :email",
                        Utilisateur.class
                )
                .setParameter("email", email.toLowerCase())
                .getResultStream()
                .findFirst();
    }

    public boolean emailExiste(String email) {
        Long nombre = entityManager
                .createQuery(
                        "SELECT COUNT(u) FROM Utilisateur u "
                                + "WHERE LOWER(u.email) = :email",
                        Long.class
                )
                .setParameter("email", email.toLowerCase())
                .getSingleResult();

        return nombre > 0;
    }

    public List<Utilisateur> rechercherActifsParType(
        TypeUtilisateur typeUtilisateur
    ) {
        return entityManager.createQuery(
                """
                SELECT u
                FROM Utilisateur u
                WHERE u.typeUtilisateur = :typeUtilisateur
                AND u.actif = true
                ORDER BY u.nom, u.prenom
                """,
                Utilisateur.class
            )
            .setParameter(
                "typeUtilisateur",
                typeUtilisateur
            )
            .getResultList();
    }

    public boolean emailExistePourAutreUtilisateur(
        String email,
        Long utilisateurId
    ) {
        Long nombre = entityManager
            .createQuery(
                """
                SELECT COUNT(u)
                FROM Utilisateur u
                WHERE LOWER(u.email) = :email
                AND u.id <> :utilisateurId
                """,
                Long.class
            )
            .setParameter("email", email.toLowerCase())
            .setParameter("utilisateurId", utilisateurId)
            .getSingleResult();

        return nombre > 0;
    }
}