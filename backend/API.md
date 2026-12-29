# Laqd API

Laravel JSON API for the marketplace. Base path: `/api/v1`.

## Setup

From `backend`, run `composer install`, configure `.env`, then run `php artisan key:generate`, `php artisan migrate --seed`, `php artisan storage:link`, and `php artisan serve`.

Set `FRONTEND_URL` to the React origin for password reset links. Configure `MAIL_MAILER` and its credentials for email delivery. For phone verification, configure `SMS_API_URL`, `SMS_API_TOKEN`, and `SMS_SENDER`; the generic SMS request sends JSON fields `to`, `from`, and `message`. In local mode only, if SMS is not configured, registration returns `data.dev_code` for testing.

Featured ads use `FEATURED_LISTING_FEE` (default 250 EGP). The `points` method debits the user's wallet in a database transaction. The `package` method creates a pending invoice; an admin marks it paid after confirming payment. Deposit requests require a receipt and reference; admins review those requests. Withdrawal requests reserve wallet balance immediately and refund it if rejected.

To create an admin account, set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` in `.env`, then run `php artisan db:seed`.

All endpoints below are under `/api/v1`.

## Public endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/home` | Categories, latest ads, featured ads, approved companies |
| GET | `/categories` | Active categories and active ad counts |
| GET | `/categories/{slug}` | Category details and current subcategories |
| GET | `/locations` | All Egyptian governorates |
| GET | `/locations?city=cairo` | Areas for a supported city key |
| GET | `/listings` | Search and filter ads |
| GET | `/listings/{id}` | Active ad details and seller name |
| GET | `/users/{id}` | Seller profile and active ads |
| GET | `/companies` | Approved company listings |
| GET | `/companies/{userId}` | Approved company profile |
| POST | `/auth/register` | Create an individual or company account and send phone OTP |
| POST | `/auth/verify-phone` | Verify OTP and return a bearer token |
| POST | `/auth/resend-code` | Resend OTP |
| POST | `/auth/login` | Sign in by email or phone |
| POST | `/auth/forgot-password` | Send password reset email |
| POST | `/auth/reset-password` | Reset password using email token |

`GET /listings` supports `q`, `category`, `subcategory`, `governorate`, `city`, `min_price`, `max_price`, `offer_type`, `brand`, `condition`, `year_from`, `year_to`, `sort` (`latest`, `price_asc`, `price_desc`) and `per_page` (1–60).

## Authenticated endpoints

Send `Authorization: Bearer <token>` on these requests.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/logout` | Revoke current token |
| GET/PATCH | `/me` | Read or update account profile |
| PUT | `/me/password` | Change password and revoke other login tokens |
| GET | `/my-listings` | Own ads; optional `status` filter |
| POST | `/listings` | Submit ad and 1–10 photos for review |
| PUT/PATCH | `/listings/{id}` | Edit own ad; changes return to review |
| DELETE | `/listings/{id}` | Delete own ad |
| POST | `/listings/{id}/offers` | Submit buyer offer |
| GET | `/my-offers` | Offers submitted by current user |
| GET | `/listings/{id}/offers` | Offers on own ad |
| PATCH | `/offers/{id}` | Accept or decline an offer |
| GET | `/favorites` | Saved active ads |
| PUT | `/favorites/{id}` | Toggle favorite |
| DELETE | `/favorites/{id}` | Remove favorite idempotently |
| GET | `/invoices` | Invoice history |
| GET | `/invoices/{id}` | Invoice details |
| GET | `/invoices/{id}/download` | Download printable HTML invoice |
| GET | `/wallet` | Balance and transactions |
| POST | `/wallet/deposits` | Submit deposit amount, payment reference and receipt image |
| POST | `/wallet/withdrawals` | Request withdrawal with payout method and destination |
| GET | `/wallet/transactions/{id}/receipt` | Download own deposit receipt |
| GET | `/business-applications/me` | Latest company conversion request |
| POST | `/business-applications` | Submit company conversion and optional logo |

## Admin endpoints

All require a bearer token belonging to a user with `role=admin`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/admin/dashboard` | Counts for marketplace operations |
| GET | `/admin/users` | Search users |
| POST/PATCH/DELETE | `/admin/categories` | Create, update and remove unused categories |
| GET | `/admin/listings/review` | Pending ad review queue |
| PATCH | `/admin/listings/{id}/review` | Approve/reject and publish paid featured ads |
| GET | `/admin/business-applications` | Company conversion queue |
| PATCH | `/admin/business-applications/{id}` | Approve/reject company conversion |
| GET | `/admin/wallet-transactions` | Search deposit/withdrawal requests |
| GET | `/admin/wallet-transactions/{id}/receipt` | Review deposit proof |
| PATCH | `/admin/wallet-transactions/{id}` | Complete/reject a wallet request |
| GET | `/admin/invoices` | All invoices |
| POST | `/admin/invoices` | Create invoice |
| PATCH | `/admin/invoices/{id}` | Mark invoice paid or void |

Validation errors return Laravel's standard `422` JSON response. Missing/expired bearer tokens return `401`; non-admin users receive `403`.
