import CheckoutClient from "./CheckoutClient";

export default async function CheckoutPage({ searchParams }) {
  const params = await searchParams;
  const initialCoupon =
    typeof params?.coupon === "string" ? params.coupon : "";

  return <CheckoutClient initialCoupon={initialCoupon} />;
}
