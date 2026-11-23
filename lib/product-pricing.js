const hasNumericPrice = (value) =>
  value !== undefined &&
  value !== null &&
  value !== "" &&
  Number.isFinite(Number(value));

export const hasPackPrice = (product, packName) => {
  const option = product?.packOptions?.find(
    (pack) => pack.name?.trim() === packName,
  );
  if (option) {
    return true;
  }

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

export const getAvailablePacks = (product) => {
  const packOptions = Array.isArray(product?.packOptions)
    ? product.packOptions.filter((pack) => pack.name?.trim())
    : [];
  if (packOptions.length) {
    return packOptions.map((pack) => pack.name.trim());
  }

  return ["Single", "Dual"].filter((packName) =>
    hasPackPrice(product, packName),
  );
};

export const getAvailableColors = (product, packName) => {
  const pack = product?.packOptions?.find(
    (option) => option.name?.trim() === packName,
  );
  const colors = pack ? pack.colors : product?.colors;

  return Array.isArray(colors)
    ? colors.filter((color) => color.name?.trim())
    : [];
};

export const getPackPrice = (product, packName) => {
  const option = product?.packOptions?.find(
    (pack) => pack.name?.trim() === packName,
  );
  if (option) {
    return Number(option.price ?? product?.price ?? 0);
  }

  if (!hasPackPrice(product, packName)) {
    return Number(product?.price || 0);
  }

  return Number(
    packName === "Dual" ? product.dualPackPrice : product.singlePackPrice,
    
  );
};

export const getColorPrice = (product, color, packName) => {
  const pack = product?.packOptions?.find(
    (option) => option.name?.trim() === packName,
  );
  if (pack) {
    const colorPrice = Number(color?.price);
    const hasColorPrice =
      color?.price !== undefined &&
      color?.price !== null &&
      color.price !== "" &&
      Number.isFinite(colorPrice);
    return hasColorPrice ? colorPrice : getPackPrice(product, packName);
  }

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

export const getPackOldPrice = (product, packName) => {
  const pack = product?.packOptions?.find(
    (option) => option.name?.trim() === packName,
  );
  return hasNumericPrice(pack?.oldPrice)
    ? Number(pack.oldPrice)
    : Number(product?.oldPrice || 0);
};

export const getColorOldPrice = (product, color, packName) =>
  hasNumericPrice(color?.oldPrice)
    ? Number(color.oldPrice)
    : getPackOldPrice(product, packName);
