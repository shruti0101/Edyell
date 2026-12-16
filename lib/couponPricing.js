export function couponAvailabilityFilter(now = new Date()) {
  return {
    active: true,
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  };
}

export function calculateCouponDiscountPaise(subtotalPaise, coupon) {
  const discountPaise =
    coupon.discountType === "percent"
      ? Math.round((subtotalPaise * Number(coupon.discountValue)) / 100)
      : Math.round(Number(coupon.discountValue) * 100);

  return Math.min(subtotalPaise, Math.max(0, discountPaise));
}

export function getCouponEligibleSubtotalPaise(items, coupon) {
  const productIds = (coupon.productIds || []).map(String);
  const eligibleProductIds = new Set(productIds);

  return items.reduce((subtotal, item) => {
    if (
      eligibleProductIds.size === 0 ||
      eligibleProductIds.has(String(item.productId))
    ) {
      return subtotal + item.lineTotalPaise;
    }
    return subtotal;
  }, 0);
}

