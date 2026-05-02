package com.major.ai_service.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.web.client.RestClientCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import java.time.Duration;

@Configuration
public class AIConfig {

    @Bean
    public ChatClient chatClient(org.springframework.ai.chat.model.ChatModel chatModel) {
        return ChatClient.builder(chatModel).build();
    }

    /**
     * This customizer intercepts the RestClient used by Ollama
     * and increases the Read Timeout.
     */
    @Bean
    public RestClientCustomizer restClientCustomizer() {
        return restClientBuilder -> restClientBuilder
                .requestFactory(new SimpleClientHttpRequestFactory() {{
                    setReadTimeout(Duration.ofMinutes(3)); // Give AI 3 mins to finish
                    setConnectTimeout(Duration.ofSeconds(10));
                }});
    }
}