import { configureStore, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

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
    },
    syncAvailability: (cart, action) => {
      for (const item of cart) {
        const outOfStock = action.payload[String(item.id)];
        if (typeof outOfStock === "boolean") {
          item.outOfStock = outOfStock;
        }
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



export const { addItem, updateQuantity, syncAvailability, clearCart } = cartSlice.actions;
export const { toggleItem } = wishlistSlice.actions;
export const { open: openCart, close: closeCart } = drawerSlice.actions;

const toastMiddleware = (storeApi) => (next) => (action) => {
  const previousState = storeApi.getState();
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
