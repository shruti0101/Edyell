This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Razorpay test checkout

Copy the Razorpay variables from `.env.example` into your ignored `.env.local` and set
`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to your Razorpay test credentials. Keep
the secret private and never prefix it with `NEXT_PUBLIC_`. Restart the development
server after changing environment variables.

Checkout creates an order record in MongoDB before opening Razorpay Checkout. The
server calculates prices from active products in MongoDB and marks an order paid
only after verifying Razorpay's payment signature.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Shipway order import

Shipway order import runs on the server when Razorpay verification marks an order
paid. It uses Shipway's `POST https://app.shipway.com/api/v2orders` endpoint with
HTTP Basic authentication. This pushes order details to Shipway but does not
select a courier, create a label, or book a shipment; those steps remain manual
in the Shipway dashboard. The `order_id` sent to Shipway matches the order ID
shown in the store (for example, `#0001`) instead of a shortened or prefixed
variant.

1. In Shipway, open **Profile → Manage profile** and copy your account email and
   **License Key**. Shipway uses the account email as the Basic Auth username and
   the License Key as the password; it does not use a separate API key for this
   endpoint.
2. Add these server-only variables to `.env.local` (do not use a `NEXT_PUBLIC_`
   prefix):

   ```dotenv
   SHIPWAY_EMAIL=your-shipway-login-email
   SHIPWAY_LICENSE_KEY=your-shipway-license-key
   ```

3. Restart the Next.js server. After a successful payment, check the Shipway
   order-sync status in **Admin → Orders**. Failed imports can be retried from
   the order details panel after correcting the cause.

The integration currently sends prepaid orders only, since checkout accepts
Razorpay payments. Billing details are not separately collected by this store,
so the push includes the checkout shipping address. Shipway requires an
e-waybill for orders above ₹50,000; enter it in the Admin order details before
retrying such an order. Keep the license key private and rotate it in Shipway if
it is ever exposed.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.








































Today’s Task Update:
Implemented color options with individual pricing based on the selected color.
Added drag-and-drop image reordering functionality for both product images and product detail images.
Developed a pack selection module.
Implemented an available accessories selection feature.