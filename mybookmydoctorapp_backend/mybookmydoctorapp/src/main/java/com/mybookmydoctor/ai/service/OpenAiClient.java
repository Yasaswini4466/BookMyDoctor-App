package com.mybookmydoctor.ai.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mybookmydoctor.ai.dto.ParsedAiIntent;
import com.mybookmydoctor.exception.AiServiceException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Low-level HTTP client that communicates with the OpenAI Chat Completions API.
 * Converts raw JSON content from the model into a {@link ParsedAiIntent}.
 */
@Component
public class OpenAiClient {

    private static final Logger log = LoggerFactory.getLogger(OpenAiClient.class);
    private static final String OPENAI_URL = "https://api.openai.com/v1/chat/completions";

    private final RestTemplate   restTemplate;
    private final ObjectMapper   objectMapper;

    @Value("${openai.api.key}")
    private String apiKey;

    @Value("${openai.model:gpt-4o-mini}")
    private String model;

    @Value("${openai.max-tokens:1200}")
    private int maxTokens;

    @Value("${openai.temperature:0.2}")
    private double temperature;

    public OpenAiClient(@Qualifier("openAiRestTemplate") RestTemplate restTemplate,
                        ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    /**
     * Sends a list of role/content messages to OpenAI and returns the parsed intent.
     *
     * @param messages list of maps containing "role" and "content" keys
     * @return ParsedAiIntent deserialised from the model's JSON output
     */
    @SuppressWarnings("unchecked")
    public ParsedAiIntent chatCompletion(List<Map<String, String>> messages) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        Map<String, Object> body = new HashMap<>();
        body.put("model", model);
        body.put("messages", messages);
        body.put("response_format", Map.of("type", "json_object"));
        body.put("temperature", temperature);
        body.put("max_tokens", maxTokens);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(OPENAI_URL, request, Map.class);

            Map<?, ?> respBody = response.getBody();
            if (respBody == null) {
                throw new AiServiceException("Empty response from OpenAI API");
            }

            List<Map<?, ?>> choices = (List<Map<?, ?>>) respBody.get("choices");
            if (choices == null || choices.isEmpty()) {
                throw new AiServiceException("No choices returned by OpenAI API");
            }

            Map<?, ?> message    = (Map<?, ?>) choices.get(0).get("message");
            String    rawContent = (String) message.get("content");

            log.debug("OpenAI raw response: {}", rawContent);
            return objectMapper.readValue(rawContent, ParsedAiIntent.class);

        } catch (HttpClientErrorException e) {
            log.error("=== OPENAI HTTP ERROR === status={} body={}", e.getStatusCode(), e.getResponseBodyAsString());
            if (e.getStatusCode() == HttpStatus.UNAUTHORIZED) {
                throw new AiServiceException("AI service authentication failed. Please contact support.");
            }
            if (e.getStatusCode() == HttpStatus.TOO_MANY_REQUESTS) {
                throw new AiServiceException("AI service is temporarily busy. Please try again in a moment.");
            }
            throw new AiServiceException("AI service HTTP error " + e.getStatusCode() + ": " + e.getResponseBodyAsString());

        } catch (ResourceAccessException e) {
            log.error("=== OPENAI NETWORK ERROR === type={} msg={} cause={}", e.getClass().getName(), e.getMessage(), e.getCause() != null ? e.getCause().getClass().getName() + ": " + e.getCause().getMessage() : "none");
            throw new AiServiceException("Network error reaching OpenAI: " + e.getMessage() + (e.getCause() != null ? " | Cause: " + e.getCause().getMessage() : ""));

        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            log.error("=== OPENAI JSON PARSE ERROR === {}", e.getMessage());
            throw new AiServiceException("AI response parse error: " + e.getMessage());

        } catch (AiServiceException e) {
            throw e;

        } catch (Exception e) {
            log.error("=== OPENAI UNEXPECTED ERROR === type={} msg={}", e.getClass().getName(), e.getMessage(), e);
            throw new AiServiceException("Unexpected AI error [" + e.getClass().getSimpleName() + "]: " + e.getMessage());
        }
    }

    /**
     * Convenience builder: constructs a single system + user message pair.
     */
    public static List<Map<String, String>> buildMessages(String systemPrompt,
                                                          List<Map<String, String>> history,
                                                          String userMessage) {
        List<Map<String, String>> messages = new ArrayList<>();

        Map<String, String> sysMsg = new HashMap<>();
        sysMsg.put("role", "system");
        sysMsg.put("content", systemPrompt);
        messages.add(sysMsg);

        if (history != null) {
            messages.addAll(history);
        }

        Map<String, String> userMsg = new HashMap<>();
        userMsg.put("role", "user");
        userMsg.put("content", userMessage);
        messages.add(userMsg);

        return messages;
    }
}
