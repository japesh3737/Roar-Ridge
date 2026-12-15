const AUTH_STORAGE_KEY = "rr_authenticated";

/**
 * Checks whether the current browser session has completed authentication.
 * Returns false when window is unavailable (SSR).
 */
export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(AUTH_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Persists authentication state for the current browser session.
 */
export function setAuthenticated(value: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (value) window.sessionStorage.setItem(AUTH_STORAGE_KEY, "1");
    else window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
}

/**
 * Returns a safe internal redirect path, falling back to "/" for external or invalid targets.
 */
export function safeRedirectTarget(target: string | null | undefined): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return "/";
  }
  return target;
}

/**
 * Builds the /login URL preserving the requested internal destination.
 */
export function loginHref(redirectTo?: string): string {
  const safe = safeRedirectTarget(redirectTo);
  return safe === "/" ? "/login" : `/login?redirect=${encodeURIComponent(safe)}`;
}
