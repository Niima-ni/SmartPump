package ma.smartpump.pompe.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class PompeRemplacementRequest {

    @NotBlank(
        message = "Le motif du remplacement est obligatoire"
    )
    @Size(
        max = 500,
        message = "Le motif ne doit pas dépasser 500 caractères"
    )
    private String motifRemplacement;

    @Valid
    @NotNull(
        message = "Les informations de la nouvelle pompe sont obligatoires"
    )
    private PompeCreationRequest nouvellePompe;

    public String getMotifRemplacement() {
        return motifRemplacement;
    }

    public void setMotifRemplacement(
        String motifRemplacement
    ) {
        this.motifRemplacement = motifRemplacement;
    }

    public PompeCreationRequest getNouvellePompe() {
        return nouvellePompe;
    }

    public void setNouvellePompe(
        PompeCreationRequest nouvellePompe
    ) {
        this.nouvellePompe = nouvellePompe;
    }
}