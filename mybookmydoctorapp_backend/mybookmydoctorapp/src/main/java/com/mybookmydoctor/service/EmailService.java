package com.mybookmydoctor.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;
import java.io.OutputStream;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Base64;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Value("${spring.mail.host:smtp.gmail.com}")
    private String smtpHost;

    @Value("${spring.mail.port:587}")
    private int smtpPort;

    @Value("${spring.mail.username:}")
    private String username;

    @Value("${spring.mail.password:}")
    private String password;

    public void sendOtpEmail(String toEmail, String otp) {
        // Always log OTP to console — visible in backend terminal for all emails (real and dummy)
        log.info("===========================================================");
        log.info("  OTP GENERATED");
        log.info("  Email  : {}", toEmail);
        log.info("  OTP    : {}", otp);
        log.info("  Expires: 5 minutes from now");
        log.info("===========================================================");

        if (username.isEmpty() || password.isEmpty()) {
            log.warn("SMTP credentials not configured — OTP only available in console above.");
            return;
        }

        String subject = "BookMyDoctor - Password Reset OTP";
        String body = "Dear User,\r\n\r\n"
                + "Your OTP for password reset is: " + otp + "\r\n\r\n"
                + "This OTP will expire in 5 minutes.\r\n"
                + "If you did not request this, please ignore this email.\r\n\r\n"
                + "Regards,\r\n"
                + "BookMyDoctor Team";

        try {
            sendSmtpEmail(toEmail, subject, body);
            log.info("OTP email also sent to {} via SMTP", toEmail);
        } catch (Exception e) {
            log.warn("SMTP delivery failed for {} (OTP still visible in console above): {}", toEmail, e.getMessage());
        }
    }

    public void sendMissedAppointmentEmail(String toEmail, String patientName,
                                           String doctorName, LocalDate date, LocalTime time) {
        if (username.isEmpty() || password.isEmpty()) {
            log.warn("Email credentials not configured. Missed appointment notification skipped for {}", toEmail);
            return;
        }

        String subject = "MyBookMyDoctor - Missed Appointment Notification";
        String body = "Dear " + patientName + ",\r\n\r\n"
                + "You missed your appointment with Dr. " + doctorName + ".\r\n\r\n"
                + "Date : " + date + "\r\n"
                + "Time : " + time + "\r\n\r\n"
                + "Please book a new appointment if needed.\r\n\r\n"
                + "Regards,\r\n"
                + "MyBookMyDoctor Team";

        try {
            sendSmtpEmail(toEmail, subject, body);
            log.info("Missed appointment email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send missed appointment email to {}: {}", toEmail, e.getMessage());
        }
    }

    private void sendSmtpEmail(String to, String subject, String body) throws Exception {
        Socket socket = new Socket();
        socket.setSoTimeout(10_000); // 10-second read timeout — prevents hanging forever
        socket.connect(new java.net.InetSocketAddress(smtpHost, smtpPort), 10_000);
        var in = socket.getInputStream();
        var out = socket.getOutputStream();

        readResponse(in);
        sendCommand(out, in, "EHLO localhost");
        sendCommand(out, in, "STARTTLS");

        // Upgrade to TLS
        SSLSocketFactory sslFactory = (SSLSocketFactory) SSLSocketFactory.getDefault();
        SSLSocket sslSocket = (SSLSocket) sslFactory.createSocket(
                socket, smtpHost, smtpPort, true);
        sslSocket.startHandshake();

        var sslIn = sslSocket.getInputStream();
        var sslOut = sslSocket.getOutputStream();

        sendCommand(sslOut, sslIn, "EHLO localhost");

        // AUTH LOGIN
        sendCommand(sslOut, sslIn, "AUTH LOGIN");
        sendCommand(sslOut, sslIn, Base64.getEncoder().encodeToString(
                username.getBytes(StandardCharsets.UTF_8)));
        sendCommand(sslOut, sslIn, Base64.getEncoder().encodeToString(
                password.getBytes(StandardCharsets.UTF_8)));

        sendCommand(sslOut, sslIn, "MAIL FROM:<" + username + ">");
        sendCommand(sslOut, sslIn, "RCPT TO:<" + to + ">");
        sendCommand(sslOut, sslIn, "DATA");

        String message = "From: " + username + "\r\n"
                + "To: " + to + "\r\n"
                + "Subject: " + subject + "\r\n"
                + "Content-Type: text/plain; charset=UTF-8\r\n"
                + "\r\n"
                + body + "\r\n.\r\n";
        sslOut.write(message.getBytes(StandardCharsets.UTF_8));
        sslOut.flush();
        readResponse(sslIn);

        sendCommand(sslOut, sslIn, "QUIT");
        sslSocket.close();
    }

    private void sendCommand(OutputStream out, java.io.InputStream in, String cmd)
            throws Exception {
        out.write((cmd + "\r\n").getBytes(StandardCharsets.UTF_8));
        out.flush();
        readResponse(in);
    }

    private String readResponse(java.io.InputStream in) throws Exception {
        byte[] buffer = new byte[1024];
        int len = in.read(buffer);
        return len > 0 ? new String(buffer, 0, len, StandardCharsets.UTF_8) : "";
    }
}
