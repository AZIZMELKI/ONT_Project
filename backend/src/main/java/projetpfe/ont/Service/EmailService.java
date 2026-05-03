package projetpfe.ont.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendConfirmationEmail(String toEmail, String clientNom,
                                      String reference, String technicienNom,
                                      String sng, String serie) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("✅ Votre réservation " + reference + " est confirmée");
            message.setText(
                    "Bonjour " + clientNom + ",\n\n" +
                            "Votre réservation " + reference + " a été confirmée par le laboratoire FH.\n\n" +
                            "Détails de la mission :\n" +
                            "- Technicien assigné : " + technicienNom + "\n" +
                            "- SNG : " + sng + "\n" +
                            "- Série : " + serie + "\n\n" +
                            "Merci de votre confiance.\n\n" +
                            "ONT - Office National des Télécommunications"
            );
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("[EmailService] Erreur envoi email : " + e.getMessage());
        }
    }

    public void sendRefusalEmail(String toEmail, String clientNom, String reference) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("❌ Votre réservation " + reference + " a été refusée");
            message.setText(
                    "Bonjour " + clientNom + ",\n\n" +
                            "Nous sommes désolés de vous informer que votre réservation " +
                            reference + " n'a pas pu être confirmée par le laboratoire FH.\n\n" +
                            "Veuillez nous contacter pour plus d'informations.\n\n" +
                            "ONT - Office National des Télécommunications"
            );
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("[EmailService] Erreur envoi email refus : " + e.getMessage());
        }
    }
}