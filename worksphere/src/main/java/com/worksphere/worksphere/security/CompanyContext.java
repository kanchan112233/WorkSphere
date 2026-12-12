
package com.worksphere.worksphere.security;

import java.util.Locale;

public final class CompanyContext {

    private static final ThreadLocal<Context> CURRENT =
            new ThreadLocal<>();

    private CompanyContext() {
    }

    // Set company context for current request
    public static void set(Long companyId, String role) {

        if (companyId == null || companyId <= 0) {
            throw new IllegalArgumentException(
                    "Invalid company ID"
            );
        }

        if (role == null || role.isBlank()) {
            throw new IllegalArgumentException(
                    "Company role is required"
            );
        }

        String normalizedRole =
                role.trim().toUpperCase(Locale.ROOT);

        CURRENT.set(new Context(companyId, normalizedRole));
    }

    // Get current company ID
    public static Long getCompanyId() {

        Context context = CURRENT.get();

        if (context == null) {
            throw new IllegalStateException(
                    "Company context is not available"
            );
        }

        return context.companyId();
    }

    // Get current company role
    public static String getRole() {

        Context context = CURRENT.get();

        if (context == null) {
            throw new IllegalStateException(
                    "Company context is not available"
            );
        }

        return context.role();
    }

    // Clear context after request
    public static void clear() {
        CURRENT.remove();
    }

    // Store company details
    private record Context(Long companyId, String role) {
    }
}
