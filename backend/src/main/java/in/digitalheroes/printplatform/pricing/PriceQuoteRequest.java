package in.digitalheroes.printplatform.pricing;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record PriceQuoteRequest(@NotBlank String productSlug, @Min(1) int quantity, @NotBlank String widthMm, @NotBlank String heightMm, String material) { }
