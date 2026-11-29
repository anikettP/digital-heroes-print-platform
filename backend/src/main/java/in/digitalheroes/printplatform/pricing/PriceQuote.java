package in.digitalheroes.printplatform.pricing;

public record PriceQuote(String productSlug, int quantity, int unitPricePaise, int subtotalPaise, int discountPaise, int totalPaise, int gstPaise) { }
