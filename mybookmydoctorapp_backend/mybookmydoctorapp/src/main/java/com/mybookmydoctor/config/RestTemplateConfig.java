package com.mybookmydoctor.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

/**
 * Provides a dedicated RestTemplate for AI (OpenAI) calls with custom timeouts.
 * The bean is named "openAiRestTemplate" to distinguish it from any default instance.
 */
@Configuration
public class RestTemplateConfig {

    @Bean("openAiRestTemplate")
    public RestTemplate openAiRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10_000);
        factory.setReadTimeout(60_000);
        return new RestTemplate(factory);
    }
}

