package com.mybookmydoctor.ai.service;

import com.mybookmydoctor.exception.TooManyRequestsException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Simple in-memory sliding window rate limiter for AI endpoints.
 * Resets counters every 60 seconds per user.
 * For multi-instance deployments, replace with a Redis-backed solution.
 */
@Component
public class AiRateLimiter {

    @Value("${ai.rate-limit.max-requests-per-minute:20}")
    private int maxRequestsPerMinute;

    private final ConcurrentHashMap<String, RequestWindow> windows = new ConcurrentHashMap<>();

    /**
     * Checks and records a request for the given user. Throws if the limit is exceeded.
     *
     * @param username the authenticated user's username
     */
    public void checkAndRecord(String username) {
        long now = System.currentTimeMillis();
        RequestWindow window = windows.compute(username, (k, existing) -> {
            if (existing == null || now - existing.windowStart > 60_000L) {
                return new RequestWindow(now, new AtomicInteger(1));
            }
            return existing;
        });

        // If it was a fresh/reset window, count was already set to 1 above
        if (now - window.windowStart <= 60_000L) {
            int count = window.count.incrementAndGet();
            if (count > maxRequestsPerMinute) {
                throw new TooManyRequestsException(
                        "You have exceeded the AI request limit. Please wait a minute before trying again.");
            }
        }
    }

    // ── internal record ───────────────────────────────────────────────────────
    private static class RequestWindow {
        final long          windowStart;
        final AtomicInteger count;

        RequestWindow(long windowStart, AtomicInteger count) {
            this.windowStart = windowStart;
            this.count       = count;
        }
    }
}
