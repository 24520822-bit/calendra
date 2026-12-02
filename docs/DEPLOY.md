# Calendra cloud deployment

Use the `production` branch for this hosted coursework demo. Use synthetic
data and the demo accounts `Admin` and `Khoa`.

1. Create a Neon Free project dedicated to Calendra. Copy its direct
   PostgreSQL connection URL with TLS enabled into the Render dashboard
   when prompted for `DATABASE_URL`.
2. Import the repository into Vercel Hobby. Select `client` as the root
   directory, select Node.js 24, and set the Production Branch to `production`. Record the
   project's production HTTPS domain.
3. Create a Render Blueprint from the repository's `production` branch.
   Provide the Neon URL for `DATABASE_URL` and the Vercel production origin
   for `CLIENT_URL`, without a trailing slash. The Blueprint generates
   `JWT_SECRET`. Render assigns its own `PORT`. The API applies migration
   and seeds the demo before it starts accepting requests.
4. Set `VITE_SERVER_URL` in Vercel's Production environment to the Render
   HTTPS origin and redeploy the frontend so Vite picks up the value.
5. Check the frontend, including a direct navigation to `/customers`.
   Open the API's `/health` and `/api-docs/`, and sign in with both demo
   accounts. Run UC01–UC03 and verify the web URL on a physical phone outside
   the development machine's network.

Render Free can take about a minute to wake after idle time. Open the
API health URL before a scheduled demo and wait for a healthy response.
