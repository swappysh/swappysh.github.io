# reviews-worker

Cloudflare Worker behind the form on `/reviews/`. Visitors post feedback here; each entry waits in
Workers KV as pending. Nothing in KV is ever shown on the site. The owner approves an entry in the
live editor (**Reviews** button), which commits it to `data/reviews.json`, and only then does it
appear on the page.

The public route is `POST /api/reviews`. It checks:

- the browser origin must be listed in `SITE_ORIGINS`;
- the body must be at most 8 KB; name 80, relation 120 and text 2,000 characters;
- a hidden `website` field must be empty (a honeypot; filled posts get a fake success);
- at most 3 posts per IP per hour (the IP is stored only as a SHA-256 hash, with a 1-hour TTL);
- at most 200 pending entries at once.

The admin routes (`GET /api/pending`, `GET` and `DELETE /api/pending/:id`) need
`Authorization: Bearer <ADMIN_TOKEN>`. Only `editor-worker` calls them.

## One-time setup

### 1. Create the KV namespaces

```bash
cd reviews-worker && npm install
npx wrangler kv namespace create reviews
npx wrangler kv namespace create reviews --preview
```

Copy the two returned IDs into the `REVIEWS` entry in `wrangler.toml` (`id` and `preview_id`).

### 2. Add the admin secret and deploy

```bash
openssl rand -base64 32                # copy the output
npx wrangler secret put ADMIN_TOKEN    # paste it
npm run check
npm run deploy
```

### 3. Connect the editor

In `editor-worker`, store the same value and redeploy:

```bash
cd ../editor-worker
npx wrangler secret put REVIEWS_ADMIN_TOKEN
npm run deploy
```

`REVIEWS_WORKER_URL` in `editor-worker/wrangler.toml` and `params.reviewsApiURL` in `config.toml`
must both match the deployed URL of this Worker. The CSP in `layouts/partials/head.html` reads
`reviewsApiURL`, so the form can reach it.

**Local dev**
```bash
echo 'ADMIN_TOKEN=...' > .dev.vars
npm run dev
```
