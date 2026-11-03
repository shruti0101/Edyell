export const hasPackPrice = (product, packName) => {
  const packPrice =
    packName === "Dual"
      ? product?.dualPackPrice
      : product?.singlePackPrice;

  return (
    packPrice !== undefined &&
    packPrice !== null &&
    packPrice !== "" &&
    Number.isFinite(Number(packPrice))
  );
};

export const getAvailablePacks = (product) =>
  ["Single", "Dual"].filter((packName) => hasPackPrice(product, packName));

export const getPackPrice = (product, packName) => {
  if (!hasPackPrice(product, packName)) {
    return Number(product?.price || 0);
  }

  return Number(
    packName === "Dual" ? product.dualPackPrice : product.singlePackPrice,
  );
};

export const getColorPrice = (product, color, packName) => {
  const packPrice = getPackPrice(product, packName);
  const hasColorPrice =
    color?.price !== undefined &&
    color?.price !== null &&
    color.price !== "" &&
    Number.isFinite(Number(color.price));

  if (!hasColorPrice) {
    return packPrice;
  }

  const packQuantity = packName === "Dual" ? 2 : 1;
  const priceDifferencePerItem =
    Number(color.price) - Number(product?.price || 0);

  return packPrice + priceDifferencePerItem * packQuantity;
};
