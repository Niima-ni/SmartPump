package ma.smartpump.pompe.service;

import jakarta.enterprise.context.ApplicationScoped;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@ApplicationScoped
public class PompePhotoService {

    private static final long TAILLE_MAXIMALE =
        5L * 1024L * 1024L;

    private final Path dossierPhotos;

    public PompePhotoService() {
        String dossierWildFly = System.getProperty(
            "jboss.server.data.dir",
            System.getProperty("java.io.tmpdir")
        );

        dossierPhotos = Path.of(
            dossierWildFly,
            "smartpump",
            "photos-pompes"
        );
    }

    public String enregistrer(
        byte[] contenu,
        String typeContenu
    ) {
        verifierPhoto(contenu, typeContenu);

        String extension = obtenirExtension(typeContenu);
        String nomFichier =
            UUID.randomUUID() + extension;

        try {
            Files.createDirectories(dossierPhotos);

            Files.write(
                dossierPhotos.resolve(nomFichier),
                contenu
            );

            return nomFichier;
        } catch (IOException exception) {
            throw new IllegalStateException(
                "Impossible d'enregistrer la photo",
                exception
            );
        }
    }

    public byte[] lire(String nomFichier) {
        if (
            nomFichier == null
                || nomFichier.isBlank()
                || nomFichier.contains("..")
                || nomFichier.contains("/")
                || nomFichier.contains("\\")
        ) {
            throw new IllegalArgumentException(
                "Photo introuvable"
            );
        }

        Path fichier = dossierPhotos.resolve(nomFichier);

        if (!Files.exists(fichier)) {
            throw new IllegalArgumentException(
                "Photo introuvable"
            );
        }

        try {
            return Files.readAllBytes(fichier);
        } catch (IOException exception) {
            throw new IllegalStateException(
                "Impossible de lire la photo",
                exception
            );
        }
    }

    public String obtenirTypeContenu(String nomFichier) {
        String nom = nomFichier.toLowerCase();

        if (nom.endsWith(".png")) {
            return "image/png";
        }

        if (nom.endsWith(".webp")) {
            return "image/webp";
        }

        return "image/jpeg";
    }

    public void supprimerSiExiste(String nomFichier) {
        if (
            nomFichier == null
                || nomFichier.isBlank()
                || nomFichier.contains("..")
                || nomFichier.contains("/")
                || nomFichier.contains("\\")
        ) {
            return;
        }

        try {
            Files.deleteIfExists(
                dossierPhotos.resolve(nomFichier)
            );
        } catch (IOException exception) {
            throw new IllegalStateException(
                "Impossible de supprimer l'ancienne photo",
                exception
            );
        }
    }

    private void verifierPhoto(
        byte[] contenu,
        String typeContenu
    ) {
        if (contenu == null || contenu.length == 0) {
            throw new IllegalArgumentException(
                "La photo est vide"
            );
        }

        if (contenu.length > TAILLE_MAXIMALE) {
            throw new IllegalArgumentException(
                "La photo ne doit pas depasser 5 Mo"
            );
        }

        if (
            typeContenu == null
                || (
                    !typeContenu.equals("image/jpeg")
                        && !typeContenu.equals("image/png")
                        && !typeContenu.equals("image/webp")
                )
        ) {
            throw new IllegalArgumentException(
                "Format accepte : JPG, PNG ou WEBP"
            );
        }
    }

    private String obtenirExtension(String typeContenu) {
        return switch (typeContenu) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
    }
}