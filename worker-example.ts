
/**
 * Cloudflare Worker Code Example
 * This logic should be deployed to a Worker bound to the custom domain.
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.slice(1);

    // Skip API routes and assets
    if (path.startsWith('api/') || path.includes('.')) {
      return fetch(request);
    }

    // Lookup short code in D1/KV
    // const link = await env.DB.prepare("SELECT originalUrl, params FROM links WHERE shortCode = ?").bind(path).first();
    const link = { originalUrl: 'https://example.com', params: '{"utm_source": "edge"}' }; // Mock

    if (link) {
      const destination = new URL(link.originalUrl);
      
      // Merge parameters
      // Fix: Ensure link.params is treated as a string before parsing
      const paramsString = typeof link.params === 'string' ? link.params : '{}';
      const originalParams = JSON.parse(paramsString);
      Object.entries(originalParams).forEach(([k, v]) => destination.searchParams.set(k, v as string));
      url.searchParams.forEach((v, k) => destination.searchParams.set(k, v));

      // Track Click at the Edge (Fire and forget)
      // ctx.waitUntil(trackClick(request, path, env));

      return Response.redirect(destination.toString(), 302);
    }

    // Fallback to Frontend SPA
    return fetch(request);
  }
};
