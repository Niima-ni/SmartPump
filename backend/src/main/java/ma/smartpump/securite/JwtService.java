package ma.smartpump.securite;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.ApplicationScoped;
import ma.smartpump.utilisateur.entity.Utilisateur;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

@ApplicationScoped
public class JwtService {

    private static final Duration DUREE_VALIDITE =
        Duration.ofHours(8);

    private SecretKey cleSignature;

    @PostConstruct
    public void initialiser() {
        String secret = System.getenv(
            "SMARTPUMP_JWT_SECRET"
        );

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                "La variable SMARTPUMP_JWT_SECRET "
                    + "est absente"
            );
        }

        byte[] cleDecodee =
            Decoders.BASE64.decode(secret.trim());

        if (cleDecodee.length < 32) {
            throw new IllegalStateException(
                "La cle JWT doit contenir au moins 32 octets"
            );
        }

        cleSignature =
            Keys.hmacShaKeyFor(cleDecodee);
    }

    public String generer(Utilisateur utilisateur) {
        Instant maintenant = Instant.now();
        Instant expiration =
            maintenant.plus(DUREE_VALIDITE);

        return Jwts.builder()
            .subject(utilisateur.getEmail())
            .claim(
                "utilisateurId",
                utilisateur.getId()
            )
            .claim(
                "role",
                utilisateur
                    .getTypeUtilisateur()
                    .name()
            )
            .issuedAt(Date.from(maintenant))
            .expiration(Date.from(expiration))
            .signWith(cleSignature)
            .compact();
    }

    public Claims validerEtLire(String jeton) {
        return Jwts.parser()
            .verifyWith(cleSignature)
            .build()
            .parseSignedClaims(jeton)
            .getPayload();
    }
}