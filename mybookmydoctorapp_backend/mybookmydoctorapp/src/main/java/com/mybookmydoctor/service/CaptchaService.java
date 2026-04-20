package com.mybookmydoctor.service;

import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CaptchaService {

    private static final int CAPTCHA_LENGTH = 6;
    private static final int IMAGE_WIDTH = 200;
    private static final int IMAGE_HEIGHT = 60;
    private static final long CAPTCHA_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

    private final SecureRandom random = new SecureRandom();

    // In-memory store: captchaId -> {text, expiryTime}
    private final Map<String, CaptchaEntry> captchaStore = new ConcurrentHashMap<>();

    public CaptchaResponse generateCaptcha() {
        // Cleanup expired entries
        long now = System.currentTimeMillis();
        captchaStore.entrySet().removeIf(e -> e.getValue().expiryTime < now);

        String text = generateRandomText();
        String captchaId = UUID.randomUUID().toString();

        captchaStore.put(captchaId, new CaptchaEntry(text, now + CAPTCHA_EXPIRY_MS));

        String imageBase64 = generateCaptchaImage(text);
        return new CaptchaResponse(captchaId, imageBase64);
    }

    public boolean validateCaptcha(String captchaId, String userInput) {
        if (captchaId == null || userInput == null) {
            return false;
        }
        CaptchaEntry entry = captchaStore.remove(captchaId); // single-use
        if (entry == null) {
            return false;
        }
        if (System.currentTimeMillis() > entry.expiryTime) {
            return false;
        }
        return entry.text.equalsIgnoreCase(userInput.trim());
    }

    private String generateRandomText() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
        StringBuilder sb = new StringBuilder(CAPTCHA_LENGTH);
        for (int i = 0; i < CAPTCHA_LENGTH; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private String generateCaptchaImage(String text) {
        BufferedImage image = new BufferedImage(IMAGE_WIDTH, IMAGE_HEIGHT,
                BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();

        // Background
        g.setColor(new Color(240, 240, 240));
        g.fillRect(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);

        // Noise lines
        for (int i = 0; i < 8; i++) {
            g.setColor(new Color(random.nextInt(200), random.nextInt(200), random.nextInt(200)));
            g.drawLine(random.nextInt(IMAGE_WIDTH), random.nextInt(IMAGE_HEIGHT),
                       random.nextInt(IMAGE_WIDTH), random.nextInt(IMAGE_HEIGHT));
        }

        // Text
        g.setFont(new Font("Arial", Font.BOLD, 30));
        for (int i = 0; i < text.length(); i++) {
            g.setColor(new Color(random.nextInt(100), random.nextInt(100), random.nextInt(100)));
            int x = 15 + i * 28;
            int y = 35 + random.nextInt(10);
            double angle = (random.nextDouble() - 0.5) * 0.4;
            g.rotate(angle, x, y);
            g.drawString(String.valueOf(text.charAt(i)), x, y);
            g.rotate(-angle, x, y);
        }

        // Noise dots
        for (int i = 0; i < 100; i++) {
            g.setColor(new Color(random.nextInt(255), random.nextInt(255), random.nextInt(255)));
            g.fillRect(random.nextInt(IMAGE_WIDTH), random.nextInt(IMAGE_HEIGHT), 2, 2);
        }

        g.dispose();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            ImageIO.write(image, "png", baos);
            return Base64.getEncoder().encodeToString(baos.toByteArray());
        } catch (IOException e) {
            throw new RuntimeException("Failed to generate CAPTCHA image", e);
        }
    }

    // Inner classes
    private static class CaptchaEntry {
        final String text;
        final long expiryTime;

        CaptchaEntry(String text, long expiryTime) {
            this.text = text;
            this.expiryTime = expiryTime;
        }
    }

    public static class CaptchaResponse {
        private final String captchaId;
        private final String imageBase64;

        public CaptchaResponse(String captchaId, String imageBase64) {
            this.captchaId = captchaId;
            this.imageBase64 = imageBase64;
        }

        public String getCaptchaId()    { return captchaId; }
        public String getImageBase64()  { return imageBase64; }
    }
}
