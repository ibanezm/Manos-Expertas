# Request negotiation

GitHub Pages serves the static site. The optional Worker requires both hostnames to be proxied in an existing Cloudflare zone with the Pages origin and HTTPS already working. Review existing routes and redirect rules before enabling it. Do not switch DNS as part of this deployment.

Run `node tests/agents.mjs` from the repository root. With an authorized account, use `npx wrangler deploy --config edge/wrangler.jsonc`. The Worker uses the published Markdown guide as the homepage representation. It preserves the origin HTML and replaces only confirmed 404 bodies for Markdown requests. Keep CDN caches from overriding Vary or caching Worker output across Accept values.

Run `node tests/agents.mjs --live` after deployment. Check both hosts, redirect chains, status, MIME types, Vary and bodies. Remove the two Worker routes to roll back to static hosting.
