package ma.smartpump.utilisateur.dto;

public class ConnexionResponse {

    private String message;
    private UtilisateurResponse utilisateur;
    private String token;

    public ConnexionResponse() {
    }

    public ConnexionResponse(
            String message,
            UtilisateurResponse utilisateur,
            String token
    ) {
        this.message = message;
        this.utilisateur = utilisateur;
        this.token = token;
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

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}