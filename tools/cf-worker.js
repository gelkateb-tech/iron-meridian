// The Cloudflare Dev Build's Worker (owner 2026-12-10: the game sits behind a Cloudflare Access login; only the owner's list gets in).
// Every request runs this first (assets.run_worker_first in wrangler.jsonc), so Cloudflare Access always sees it. Belt and braces: a
// request that reaches here without the token Access adds after a login (header Cf-Access-Jwt-Assertion) gets "locked", never the game.
// Then the file is served from the static assets as before.
export default {
  async fetch(request, env) {
    if (!request.headers.get('Cf-Access-Jwt-Assertion'))
      return new Response('Locked: this Dev Build needs a login.', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
    return env.ASSETS.fetch(request);
  }
};
