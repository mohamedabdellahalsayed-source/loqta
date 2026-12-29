# Laqta Marketplace

Laqta is an Arabic classifieds marketplace for listings, sellers, offers, favorites, wallet requests, and administration. The React frontend uses the Laravel API for marketplace data and account actions.

## Run locally

Start the backend first:

```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

In a second terminal, start the frontend from the repository root:

```powershell
npm install
npm run dev
```

The frontend defaults to `http://127.0.0.1:8000/api/v1`. Set `VITE_API_BASE_URL` in the root `.env.local` when the API is hosted elsewhere. Restart Vite after changing environment variables.

## Production setup

- Set `APP_ENV=production`, `APP_DEBUG=false`, a strong `APP_KEY`, the production `APP_URL`, and `FRONTEND_URL` in the backend environment.
- Configure a production database, run `php artisan migrate --force`, and configure persistent public file storage and HTTPS.
- Set the frontend build variable `VITE_API_BASE_URL` to the public API URL before `npm run build`.
- Configure the SMS provider using `SMS_API_URL`, `SMS_API_TOKEN`, and `SMS_SENDER`; verify the provider request format with the provider account. Phone verification needs this provider outside local development.
- Configure mail delivery for password reset links.
- Wallet deposits and withdrawals are requests reviewed in the admin dashboard. Automatic card or payment-gateway processing needs a payment provider account and credentials.

## Project commands

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

Laravel commands run from `backend/`. The frontend build runs TypeScript project checks before creating `dist/`.

## Free preview deployment

This project can use free host-provided addresses such as `laqta.pages.dev` for the frontend and `laqta-api.onrender.com` for the API. A registered `.com` or other custom domain is separate and usually costs money.

1. Create a GitHub repository and push this project. The root and backend ignore rules exclude local `.env` files; commit only the example env files.
2. In Cloudflare Pages, connect the repository. Use the repository root, build command `npm run build`, and output directory `dist`. Set `VITE_API_BASE_URL` to the Render API URL plus `/api/v1`.
3. In Render, create a Web Service from the same repository, set Root Directory to `backend`, choose Docker, and use port `10000`. The included Dockerfile runs Laravel migrations and seeds the starter categories during startup, then serves Laravel's health route at `/up`.
4. Create a Postgres project and set Render's `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, and `DB_SSLMODE=require`. Use the provider's pooled connection details if its direct database address is not reachable from Render.
5. Create an R2 bucket, enable public reads for listing media, and set `PUBLIC_DISK_DRIVER=s3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION=auto`, `AWS_BUCKET`, `AWS_ENDPOINT`, and `AWS_URL` in Render. Keep these secrets in Render's environment settings, never in GitHub.
6. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` (generate with `php artisan key:generate --show`), `APP_URL` to the Render URL, and both `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` to the exact Pages URL. Deploy the backend, then the frontend.

Free preview services can sleep, pause after inactivity, or enforce monthly limits. Configure a real SMS provider and mail delivery separately for phone verification and password-reset messages.
