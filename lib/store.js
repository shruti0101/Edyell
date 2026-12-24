import { configureStore, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import { getVariantStock } from "@/lib/product-inventory";

const persistedState = () => {
  if (typeof window === "undefined") return undefined;

  try {
    const savedState = JSON.parse(window.localStorage.getItem("edyell-store") || "null");
    return savedState && typeof savedState === "object" ? savedState : undefined;
  } catch {
    return undefined;

  }
};

const cartSlice = createSlice({




  
  name: "cart",
  initialState: [],
  reducers: {
    addItem: (cart, action) => {
      const { item, quantity = 1 } = action.payload;
      const existingItem = cart.find(
        (cartItem) =>
          String(cartItem.id) === String(item.id) &&
          String(cartItem.variantId || "") === String(item.variantId || ""),
      );

      if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.availableStock = item.availableStock;
        existingItem.trackInventory = item.trackInventory !== false;
        existingItem.outOfStock = Boolean(item.outOfStock);
        existingItem.stockLimitExceeded =
          existingItem.trackInventory &&
          typeof existingItem.availableStock === "number" &&
          existingItem.quantity > existingItem.availableStock;

      } else {
        cart.push({ ...item, quantity });

      }
    },



    updateQuantity: (cart, action) => {

      const { id, variantId, quantity } = action.payload;
      const matchesItem = (cartItem) =>
        String(cartItem.id) === String(id) &&
        String(cartItem.variantId || "") === String(variantId || "");
      const item = cart.find(matchesItem);


      if (!item) return;
      if (quantity <= 0) {
        return cart.filter((cartItem) => !matchesItem(cartItem));
      }
      

      item.quantity = quantity;
      item.stockLimitExceeded =
        item.trackInventory &&
        typeof item.availableStock === "number" &&
        quantity > item.availableStock;
    },
    syncAvailability: (cart, action) => {
      for (const item of cart) {
        const product = action.payload[String(item.id)];
        if (!product) {
          item.availableStock = 0;
          item.outOfStock = true;
          item.stockLimitExceeded = item.quantity > 0;
          continue;
        }

        item.trackInventory = product.trackInventory !== false;
        item.availableStock = getVariantStock(product, {
          packName: item.packName || "",
          colorId: item.colorId || "",
          colorName: item.colorName || "",
          colorValue: item.colorValue || "",
        });
        item.outOfStock =
          product.active === false ||
          Boolean(product.outOfStock) ||
          (item.trackInventory && item.availableStock <= 0);
        item.stockLimitExceeded =
          item.trackInventory && item.quantity > item.availableStock;
      }
    },
    clearCart: () => [],
  },
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: [],
  reducers: {
    toggleItem: (wishlist, action) => {
      const productId = String(action.payload);
      const index = wishlist.indexOf(productId);

      if (index === -1) {
        wishlist.push(productId);
      } else {
        wishlist.splice(index, 1);
      }
    },
  },
});



const drawerSlice = createSlice({
  name: "drawer",
  initialState: false,
  reducers: {
    open: () => true,
    close: () => false,
  },
});

const stockEnquirySlice = createSlice({
  name: "stockEnquiry",
  initialState: null,
  reducers: {
    openStockEnquiry: (_state, action) => action.payload,
    closeStockEnquiry: () => null,
  },
});


export const { addItem, updateQuantity, syncAvailability, clearCart } = cartSlice.actions;
export const { toggleItem } = wishlistSlice.actions;
export const { open: openCart, close: closeCart } = drawerSlice.actions;
export const { openStockEnquiry, closeStockEnquiry } = stockEnquirySlice.actions;

const toastMiddleware = (storeApi) => (next) => (action) => {
  const previousState = storeApi.getState();

  if (addItem.match(action)) {
    const { item, quantity = 1 } = action.payload;
    const existingItem = previousState.cart.find(
      (cartItem) =>
        String(cartItem.id) === String(item.id) &&
        String(cartItem.variantId || "") === String(item.variantId || ""),
    );
    if (
      item.trackInventory !== false &&
      typeof item.availableStock === "number" &&
      (existingItem?.quantity || 0) + quantity > item.availableStock
    ) {
      storeApi.dispatch(
        openStockEnquiry({
          item,
          requestedQuantity: (existingItem?.quantity || 0) + quantity,
        }),
      );
      return action;
    }
  }

  if (updateQuantity.match(action) && action.payload.quantity > 0) {
    const item = previousState.cart.find(
      (cartItem) =>
        String(cartItem.id) === String(action.payload.id) &&
        String(cartItem.variantId || "") ===
          String(action.payload.variantId || ""),
    );
    if (
      item?.trackInventory !== false &&
      typeof item?.availableStock === "number" &&
      action.payload.quantity > item.availableStock
    ) {
      storeApi.dispatch(
        openStockEnquiry({
          item,
          requestedQuantity: action.payload.quantity,
        }),
      );
      return action;
    }
  }

  const result = next(action);

  if (typeof window !== "undefined") {
    if (addItem.match(action)) {
      toast.success(`${action.payload.item.name} added to cart`);
    } else if (toggleItem.match(action)) {
      const added = storeApi 
        .getState()
        .wishlist.includes(String(action.payload));
      toast.success(added ? "Added to wishlist" : "Removed from wishlist");
    } else if (
      updateQuantity.match(action) &&
      action.payload.quantity <= 0
    ) {
      const removedItem = previousState.cart.find(
        (item) =>
          String(item.id) === String(action.payload.id) &&
          String(item.variantId || "") ===
            String(action.payload.variantId || ""),
      );
      if (removedItem) toast.success(`${removedItem.name} removed from cart`);
    }
  }

  return result;
};

export const store = configureStore({
  reducer: {
    cart: cartSlice.reducer,
    wishlist: wishlistSlice.reducer,
    isCartOpen: drawerSlice.reducer,
    stockEnquiry: stockEnquirySlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(toastMiddleware),
  preloadedState: (() => {
    const savedState = persistedState();
    return savedState
      ? {
          cart: Array.isArray(savedState.cart) ? savedState.cart : [],
          wishlist: Array.isArray(savedState.wishlist) ? savedState.wishlist : [],
          isCartOpen: false,
        }
      : undefined;
  })(),
});

if (typeof window !== "undefined") {
  store.subscribe(() => {
    const state = store.getState();
    window.localStorage.setItem(
      "edyell-store",
      JSON.stringify({ cart: state.cart, wishlist: state.wishlist })
    );
  });
}
