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



















































   {relatedProducts.length > 0 && (
      <section className="mx-auto w-full max-w-[1480px] px-5 pb-[170px] ">


        <div className="mb-[65px] text-center">
          <h2 className="text-[29px] font-semibold uppercase tracking-[-0.01em] text-[#333]">
            Related Products
          </h2>



          <div className="mx-auto mt-[34px] h-[1px] w-[34px] bg-[#ddd]" />
        </div>



        <div className="relative px-[45px]">


        <button
            type="button"
            className="related-prev absolute left-0 top-[100px] z-20 flex h-[32px] w-[32px] items-center justify-center bg-white text-black transition hover:bg-[#f5f5f5]"
            aria-label="Previous products"
          >
            <ChevronLeft size={25} strokeWidth={1.3} />
          </button>



    
          <Swiper
            modules={[Navigation]}
            navigation={{
              prevEl: ".related-prev",
              nextEl: ".related-next",
            }}
            spaceBetween={12}





            watchOverflow={true}
            breakpoints={{
              480: {
                slidesPerView: 2,
                spaceBetween: 12,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 12,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 12,
              },
            }}
            className="related-products-swiper"
          >
            {relatedProducts.map((item) => {
              const image =
                item.mainImage ||
                item.image ||
                item.images?.[0] ||
                "/singleprod/1.png";

              return (
                <SwiperSlide key={item._id}>
                  <Link
                    href={`/product/${item.slug}`}
                    className="group block min-w-0"
                  >
                    
                    <div className="flex h-[195px] w-full items-center justify-center overflow-hidden bg-white">
                      <Image
                        src={image}
                        alt={item.name || "Related product"}
                        width={300}
                        height={195}
                        unoptimized
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                  
                    <p className="mt-[10px] min-h-[40px] text-[20px] font-bold leading-normal text-[#000]">
                      {item.name}
                    </p>
                    {/* {item.subtitle && (
                      <p className="mt-1 text-[13px] leading-5 text-[#777]">
                        {item.subtitle}
                        
                      </p>
                    )} */}

                    {/* RATING */}
                    {/* <div className="mt-[7px] flex items-center gap-[7px]">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            fill="currentColor"
                            strokeWidth={1}
                            className="text-black"
                          />
                        ))}
                      </div>

                      <span className="text-[10px] text-[#555] underline">
                        {Array.isArray(item.reviews)
                          ? item.reviews.filter(
                              (review) => review.status === "approved",
                            ).length
                          : Number(item.reviews || 0)}{" "}
                        reviews
                      </span>
                    </div> */}

                    {/* PRICE */}
                    <div className="mt-[7px] flex items-center gap-[7px]">
                      <span className="text-[20px] text-[#848484]">
                        ₹{Number(item.price || 0).toFixed(2)}
                      </span>

                      {item.oldPrice && (
                        <span className="text-[12px] text-[#999] line-through">
                          ₹{Number(item.oldPrice).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </Link>
                </SwiperSlide>
              );
            })}
          </Swiper>

        
          <button
            type="button"
            className="related-next absolute right-0 top-[100px] z-20 flex h-[32px] w-[32px] items-center justify-center bg-white text-black transition hover:bg-[#f5f5f5]"
            aria-label="Next products"
          >
            <ChevronRight size={25} strokeWidth={1.3} />
          </button>
        </div>
      </section>
      )}















      i have the medical of doctor and i want to create a mock consultancy fee bill image with this doctor details the sample of bill i sent you is the first image and the second image is the medical
       of the doctor
















<!-- 
      Updated product category sorting in  app/shop/page.jsx .
Prioritized product categories in the following order:
Helmet Headsets
Intercom Headsets
Riding Headsets
All Other Categories
Updated the category display order to show the three priority categories first on the shop page. -->