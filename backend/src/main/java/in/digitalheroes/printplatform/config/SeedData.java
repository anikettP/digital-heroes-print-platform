package in.digitalheroes.printplatform.config;

import in.digitalheroes.printplatform.catalog.Product;
import in.digitalheroes.printplatform.catalog.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class SeedData {
  @Bean CommandLineRunner seedProducts(ProductRepository products) {
    return args -> { if (products.count() == 0) products.saveAll(java.util.List.of(
      new Product("labels-stickers", "Custom Labels & Stickers", "Labels & Stickers", "Durable custom labels for products, packaging and events.", 850, 50, false),
      new Product("race-numbers", "Race & Event Numbers", "Race & Event Numbers", "Variable-data race plates and event bibs.", 1200, 25, true),
      new Product("mtb-boards", "MTB Number Boards", "MTB Boards", "High-impact boards for race-day performance.", 1800, 10, true),
      new Product("stamps", "Custom Stamps", "Stamps", "Practical branded stamps for everyday work.", 45000, 1, false),
      new Product("trophies", "Trophies & Awards", "Trophies", "Personalised awards for every achievement.", 65000, 1, true),
      new Product("laser-cut", "Laser-cut Work", "Laser-cut Work", "Precision-cut signage, tags and bespoke pieces.", 15000, 1, false)
    )); };
  }
}
