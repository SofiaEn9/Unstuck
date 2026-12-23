import "server-only";

// Temporary local development access. Replace with real authorization before deployment.
export function localAdminAccess(request: Request) {
 const host = request.headers.get("host");
 return process.env.NODE_ENV === "development" && Boolean(host && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host));
}

export function sameOrigin(request: Request) {
 const origin = request.headers.get("origin");
 const host = request.headers.get("host");
 if (!origin || !host) return false;
 try { return new URL(origin).host === host; } catch { return false; }
}
