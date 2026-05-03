package projetpfe.ont;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OntApplication {
    public static void main(String[] args) {
        SpringApplication.run(OntApplication.class, args);
        System.out.println("========================================");
        System.out.println("   🚀 ONT Application démarrée !");
        System.out.println("   📍 API disponible sur : http://localhost:8082");
        System.out.println("========================================");
    }
}