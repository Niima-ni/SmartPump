package ma.smartpump.utilisateur.dto;

public class ConnexionResponse {

    private String message;
    private UtilisateurResponse utilisateur;

    public ConnexionResponse() {
    }

    public ConnexionResponse(
            String message,
            UtilisateurResponse utilisateur
    ) {
        this.message = message;
        this.utilisateur = utilisateur;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public UtilisateurResponse getUtilisateur() {
        return utilisateur;
    }

    public void setUtilisateur(UtilisateurResponse utilisateur) {
        this.utilisateur = utilisateur;
    }
}