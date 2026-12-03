import { getAvailableColors, getAvailablePacks } from "@/lib/product-pricing";

const getColorKey = (color) =>
  String(color?._id || JSON.stringify([color?.name || "", color?.value || ""]));

export const getCartVariantId = (packName, color) =>
  JSON.stringify([packName || "", color ? getColorKey(color) : ""]);

const stockValue = (value, fallback = 0) => {
  const resolved = value === undefined || value === null || value === ""
    ? fallback
    : Number(value);
  return Number.isFinite(resolved) ? Math.max(0, resolved) : 0;
};

export const getVariantStock = (
  product,
  { packName = "", colorId = "", colorName = "", colorValue = "" } = {},
) => {
  if (!product || product.outOfStock) return 0;
  if (product.trackInventory === false) return null;

  const packs = Array.isArray(product.packOptions) ? product.packOptions : [];
  const pack = packs.length
    ? packs.find((option) => option.name?.trim() === packName) || packs[0]
    : null;
  const colors = pack
    ? Array.isArray(pack.colors)
      ? pack.colors
      : []
    : Array.isArray(product.colors)
      ? product.colors
      : [];

  if (colors.length) {
    const color =
      colors.find((option) => colorId && String(option._id) === colorId) ||
      colors.find(
        (option) =>
          option.name?.trim() === colorName &&
          (!colorValue || String(option.value || "") === colorValue),
      ) ||
      colors[0];
    return stockValue(color.stock, product.stock);
  }

  return stockValue(pack?.stock, product.stock);
};

export const getDefaultStockVariant = (product) => {
  const packNames = getAvailablePacks(product);
  const options = packNames.length ? packNames : [""];
  let firstOption = null;

  for (const packName of options) {
    const colors = getAvailableColors(product, packName);
    const variants = colors.length ? colors : [null];
    for (const color of variants) {
      const availableStock = getVariantStock(product, {
        packName,
        colorId: color?._id ? String(color._id) : "",
        colorName: color?.name || "",
        colorValue: color?.value || "",
      });
      const option = { packName, color, availableStock };
      if (!firstOption) firstOption = option;

      if (availableStock === null || availableStock > 0) return option;
    }
  }

  return firstOption || {
    packName: "",
    color: null,
    availableStock: getVariantStock(product),
  };
};



export const getProductStocks = (product) => {
  if (!product || product.outOfStock) return [0];
  if (product.trackInventory === false) return [null];

  const packs = Array.isArray(product.packOptions) ? product.packOptions : [];
  if (packs.length) {
    const variants = packs.flatMap((pack) => {
      const colors = Array.isArray(pack.colors) ? pack.colors : [];
      return colors.length


        ? colors
        : [pack];

    });


    if (variants.some((variant) => variant.stock !== undefined && variant.stock !== null)) {
      return variants.map((variant) => stockValue(variant.stock, product.stock));
    }
    return [stockValue(product.stock)];
  }
 

  
  const colors = Array.isArray(product.colors) ? product.colors : [];
  if (
    colors.some((color) => color.stock !== undefined && color.stock !== null)
  ) {
    return colors.map((color) => stockValue(color.stock, product.stock));
  }
  return [stockValue(product.stock)];
};

export const hasNoAvailableInventory = (product) =>
  product?.trackInventory !== false &&
  getProductStocks(product).every((stock) => stock <= 0);

export const isProductOutOfStock = (product) =>
  !product ||
  product.active === false ||
  Boolean(product.outOfStock) ||
  (product.trackInventory !== false &&
    getProductStocks(product).every((stock) => stock <= 0));

export const decrementVariantStock = (product, item) => {
  if (product.trackInventory === false) return;

  const decrement = (variant) => {
    const current =
      variant.stock === undefined || variant.stock === null
        ? stockValue(product.stock)
        : stockValue(variant.stock);
    if (current < item.quantity) {
      throw new Error(`INSUFFICIENT_STOCK:${product.name}:${current}`);
    }

    if (variant.stock === undefined || variant.stock === null) {
      product.stock = current - item.quantity;
    } else {
      variant.stock = current - item.quantity;
    }
  };

  const packs = Array.isArray(product.packOptions) ? product.packOptions : [];
  const pack = packs.length
    ? packs.find((option) => option.name?.trim() === item.packName)
    : null;
  if (packs.length && !pack) {
    throw new Error(`VARIANT_NOT_FOUND:${product.name}`);
  }

  const colors = pack
    ? Array.isArray(pack.colors)
      ? pack.colors
      : []
    : Array.isArray(product.colors)
      ? product.colors
      : [];

  if (colors.length) {
    const legacyColorName = item.colorName
      ? item.colorName
      : item.name.startsWith(`${product.name} - `)
        ? item.name.slice(`${product.name} - `.length)
        : "";
    const color =
      colors.find(  (option) => item.colorId && String(option._id) === item.colorId,
      ) ||
      colors.find(
        (option) =>
          option.name?.trim() === legacyColorName &&
          (!item.colorValue ||
            String(option.value || "") === item.colorValue),
      );
    if (!color) throw new Error(`VARIANT_NOT_FOUND:${product.name}`);
    decrement(color);
    return;
  }

  decrement(pack || product);
};
