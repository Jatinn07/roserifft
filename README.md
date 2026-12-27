# Roserifft

## Development

Use Node.js 24 for development and the test suite.

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm start
```

## Lint

```bash
npm run lint
```

## Accounts and database

Authentication uses Clerk. Use development Clerk keys on localhost and production keys on the configured live domain. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `DATABASE_URL` in `.env`.

PostgreSQL uses `pg` with Drizzle. The schemas are in `db/schema/`; migrations are committed under `drizzle/`.

```bash
npm run db:generate
npm run db:migrate
```

The account API synchronizes the signed-in Clerk user before loading their profile. Users can manage their details and multiple saved addresses at `/account`. Profile, address, and checkout API handlers verify the Clerk session and scope all data to its user ID. Email verification comes from Clerk; contact mobile numbers are not treated as verified identifications.

The avatar menu opens the customer dashboard at `/account` or signs the user out. The dashboard has dedicated profile, address, order history, order detail, and wishlist pages. Order history is paginated and filtered using the signed-in user's database records. Only paid online orders (including later refunds) and cash-on-delivery orders appear in the dashboard and its counts. Unpaid online checkouts are excluded from history and customer order detail pages. Delivery details and purchased prices come from the saved order snapshots. Cancellation and delivery-change requests go through the contact form with the order reference prefilled; customers cannot directly cancel or refund orders. Wishlist items remain saved in the current browser.

For changes made outside the application, configure a Clerk webhook at `https://YOUR_DOMAIN/api/webhooks/clerk` for `user.created`, `user.updated`, and `user.deleted`. Add its signing secret as `CLERK_WEBHOOK_SIGNING_SECRET`. The handler verifies signatures and fetches the latest Clerk user before synchronizing. Normal signed-in account loading also synchronizes without requiring a webhook.

## Checkout and Razorpay

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on the server. Start with Test mode keys. The API key secret is never sent to the browser; checkout receives only the public key ID.

Checkout saves orders, purchased item snapshots, and Razorpay payment attempts in PostgreSQL. Monetary columns use `numeric(12, 2)` in rupees. Amounts are converted to integer paise only for Razorpay. The server calculates prices from the catalogue and validates the signed-in user and address ownership. Repeated submissions with the same checkout key reuse the order.

Online orders are confirmed only after signature verification and a captured payment, or a verified capture webhook. Pay-on-delivery orders are confirmed with payment pending. The success page reads the saved order belonging to the signed-in user.

### Razorpay webhook

1. In Razorpay Dashboard, choose the same Test or Live mode as your API keys.
2. Go to Account & Settings → Webhooks → Add New Webhook.
3. Enter `https://YOUR_DOMAIN/api/webhooks/razorpay` as the webhook URL. Use a publicly reachable HTTPS deployment; localhost cannot receive deliveries.
4. Choose a strong secret and set the identical value as `RAZORPAY_WEBHOOK_SECRET` in your local and deployment environment. This is separate from `RAZORPAY_KEY_SECRET` and the Clerk webhook secret.
5. Subscribe to `payment.captured`, `payment.failed`, `order.paid`, and `refund.processed`.
6. Add an alert email, create the webhook, and restart/redeploy after updating environment variables.

The handler verifies the raw request signature, matches the payment amount and gateway order, and handles duplicate and out-of-order capture/failure notifications. Refund notifications fetch the current payment before updating refunded amounts. Refunds can be issued from Razorpay Dashboard; the site does not initiate refunds.

Enable automatic payment capture in Razorpay Dashboard for payments that complete after the browser closes. The browser confirmation also captures an authorized payment on the server when needed. Test the full checkout and webhook delivery in Test mode before switching to Live keys and configuring the Live webhook.

## Policies and public contact

The Privacy Policy, Returns & Cancellations, and Terms & Conditions are served at `/privacy-policy`, `/returns-policy`, and `/terms-and-conditions`. Public contact information is maintained in `lib/store-info.ts`: Rose Rift, `care@roserift.in`, and `+91 99831 84113`.

The drafted returns policy uses a 7-day window for eligible unused-item return requests, with hygiene and custom-item exclusions for change-of-mind returns and statutory rights preserved. Review and approve the operational terms and required seller/grievance disclosures before public launch. Private address information must not be added to public pages or frontend data without the owner's permission.

Before accepting live payments, confirm the actual product descriptions, materials, prices, sample reviews, delivery coverage and fulfilment process. Product PIN-code checks currently validate format only. Catalogue inventory is maintained in the source and is not an inventory-management integration.

## Validation

```bash
npm run lint
npx next typegen
npx tsc --noEmit
npm test
npm run build
```

Never commit `.env` files or credentials. Configure production environment variables and both live webhooks separately in the hosting environment; local `.env` values are not deployed automatically.

The contact form also requires `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and `CONTACT_TO_EMAIL`. Use a sender/domain authorised by Resend and a monitored team inbox. Public support details and internal delivery credentials are separate settings. The contact endpoint's in-memory submission limiter applies per running instance; configure platform-level abuse protection for a multi-instance deployment.
