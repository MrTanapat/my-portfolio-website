/**
 * Determines whether a URL should skip Next.js Image Optimization.
 * Local streaming API routes, data URIs, and SVGs bypass optimizer to avoid
 * broken transforms or redirect issues.
 */
export function isUnoptimizedImageUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.startsWith("/api/media/") ||
    lower.startsWith("data:") ||
    lower.endsWith(".svg") ||
    lower.includes(".svg?")
  );
}
