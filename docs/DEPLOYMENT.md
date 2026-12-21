# Deployment

## 1. Environments

Recommended:
- Local development.
- Shared hackathon staging/demo.

Do not create a production emergency service environment under this project specification.

## 2. Supabase

1. Create a dedicated demo project.
2. Apply migrations in order.
3. Enable required Supabase Auth settings and callback URLs.
4. Confirm RLS is enabled and tests pass.
5. Load only synthetic data.
6. Store the URL, anon key and service-role key in the host's secret manager/environment settings.
7. Confirm database region and any data-residency implications with the team before use of non-synthetic data.

## 3. Next.js hosting

Vercel is the default recommendation because it supports Next.js with minimal deployment setup. Another compatible host can be used if required by the event.

1. Push the repository to a private or approved Git repository.
2. Import the project into the host.
3. Add environment variables from `.env.example`.
4. Keep `DEMO_MODE=true` and `ROUTES_PROVIDER=mock` for first deploy.
5. Deploy preview and smoke-test all roles.
6. Enable only the required redirect/auth callback URLs.

## 4. Map integration

If using Google Maps Platform:
- restrict browser key by allowed web origins and necessary APIs;
- keep Routes API key server-side;
- set quotas/budget alerts as available;
- review current India pricing, free usage caps, billing requirements and provider terms;
- do not request route data more frequently than needed;
- use mock route adapter when live routing is unavailable.

## 5. Pre-demo checklist

- [ ] Prototype warning and 108/112 fallback visible.
- [ ] Demo labels visible on all simulated records and routes.
- [ ] No real patient/provider data.
- [ ] No secret values in repository or build artifacts.
- [ ] All demo accounts work.
- [ ] Seed/reset command verified.
- [ ] Patient, driver, dispatcher and admin views tested.
- [ ] No eligible ambulance path tested.
- [ ] Realtime disconnect path tested.
- [ ] RLS and assignment concurrency tests pass.
- [ ] Known limitations ready to explain to judges.

## 6. Rollback

If deployment breaks, revert to the last known-good commit or redeploy the last successful build. Do not bypass authentication, RLS or the emergency warning to make a demo work. If secrets are exposed, rotate them.
