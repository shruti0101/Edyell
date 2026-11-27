// "use client";

// import Image from "next/image";
// import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
// import { useDispatch, useSelector } from "react-redux";
// import { closeCart, updateQuantity } from "@/lib/store";
// import Link from "next/link";
// export default function CartDrawer() {
//   const dispatch = useDispatch();
//   const cart = useSelector((state) => state.cart);
//   const isOpen = useSelector((state) => state.isCartOpen);

//   const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
//   const subtotal = cart.reduce(
//     (total, item) => total + Number(item.price || 0) * item.quantity,
//     0
//   );

//   return (
//     <>
//       {isOpen && (
//         <button
//           type="button"
//           aria-label="Close cart"
//           onClick={() => dispatch(closeCart())}
//           className="fixed inset-0 z-40 bg-black/35"
//         />
//       )}

//       <aside
//         aria-label="Shopping cart"
//         className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-[420px] flex-col bg-white shadow-[-12px_0_35px_rgba(0,0,0,0.15)] transition-transform duration-300 ${
//           isOpen ? "translate-x-0" : "translate-x-full"
//         }`}
//       >
//         <div className="flex items-center justify-between border-b border-[#e5e5e5] px-6 py-5">
//           <div className="flex items-center gap-3">
//             <ShoppingBag size={20} strokeWidth={1.7} />
//             <h2 className="text-[18px] font-semibold">Your cart</h2>
//             <span className="text-[12px] text-[#777]">({itemCount})</span>
//           </div>
//           <button type="button" onClick={() => dispatch(closeCart())} aria-label="Close cart" className="p-1">
//             <X size={20} />
//           </button>
//         </div>

//         <div className="flex-1 overflow-y-auto px-6 py-5">
//           {cart.length === 0 ? (
//             <div className="flex h-full flex-col items-center justify-center text-center">
//               <ShoppingBag size={34} strokeWidth={1.2} className="mb-4 text-[#999]" />
//               <p className="text-[15px] font-medium">Your cart is empty</p>
//               <p className="mt-1 text-[12px] text-[#777]">Add a product to see it here.</p>
//             </div>
//           ) : (
//             <div className="space-y-5">
//               {cart.map((item) => (
//                 <div key={item.id} className="flex gap-3 border-b border-[#eee] pb-5">
//                   <div className="flex h-[78px] w-[78px] shrink-0 items-center justify-center bg-[#f7f7f7]">
//                     <Image src={item.image} alt={item.name} width={78} height={78} className="h-full w-full object-contain" />
//                   </div>
//                   <div className="min-w-0 flex-1">
//                     <div className="flex justify-between gap-3">
//                       <p className="line-clamp-2 text-[13px] font-medium">{item.name}</p>
//                       <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, quantity: 0 }))} aria-label={`Remove ${item.name}`} className="shrink-0 text-[#888] hover:text-black">
//                         <Trash2 size={15} />
//                       </button>
//                     </div>
//                     <p className="mt-2 text-[13px] text-[#555]">₹{Number(item.price || 0).toFixed(2)}</p>
//                     <div className="mt-2 flex h-[28px] w-[86px] items-center border border-[#ccc]">
//                       <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))} aria-label="Decrease quantity" className="flex h-full w-[28px] items-center justify-center"><Minus size={12} /></button>
//                       <span className="flex-1 text-center text-[12px]">{item.quantity}</span>
//                       <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))} aria-label="Increase quantity" className="flex h-full w-[28px] items-center justify-center"><Plus size={12} /></button>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         <div className="border-t border-[#e5e5e5] px-6 py-5">
//           <div className="mb-4 flex items-center justify-between text-[15px] font-semibold">
//             <span>Subtotal</span>
//             <span>₹{subtotal.toFixed(2)}</span>
//           </div>


// <Link href="/cart" onClick={() => dispatch(closeCart())}>


//           <button type="button" disabled={!cart.length} className="h-[48px] w-full bg-black text-[12px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:bg-[#ddd]">
//             Checkout
//           </button>

//           </Link>
//         </div>
//       </aside>
//     </>
//   );
// }












"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { closeCart, syncAvailability, updateQuantity } from "@/lib/store";
import Link from "next/link";

export default function CartDrawer() {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);
  const isOpen = useSelector((state) => state.isCartOpen);
  const cartItemIds = cart.map((item) => item.id).join(",");

  useEffect(() => {
    if (!cartItemIds) return;

    let cancelled = false;

    const refreshAvailability = async () => {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Unable to refresh cart product availability.");
        }

        const products = await response.json();
        if (!Array.isArray(products)) {
          throw new Error("The product availability response was invalid.");
        }

        if (cancelled) return;

        const availability = Object.fromEntries(
          products.map((product) => [String(product._id), product]),
        );
        dispatch(syncAvailability(availability));
      } catch (error) {
        console.error("CART AVAILABILITY SYNC ERROR:", error);
      }
    };

    refreshAvailability();
    window.addEventListener("focus", refreshAvailability);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", refreshAvailability);
    };
  }, [cartItemIds, dispatch, isOpen]);

  const itemCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price || 0) * item.quantity,
    0
  );

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close cart"
          onClick={() => dispatch(closeCart())}
          className="fixed left-0 right-0 top-[110px] bottom-0 z-40 "
        />
      )}

      {/* Cart Drawer */}
      <aside
        aria-label="Shopping cart"
        className={`fixed right-0 top-[110px] z-50 flex h-[calc(100vh-110px)] w-full max-w-[420px] flex-col bg-white shadow-[-12px_0_35px_rgba(0,0,0,0.15)] transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5e5e5] px-6 py-4">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} strokeWidth={1.7} />

            <h2 className="text-[18px] font-semibold">
              Your cart
            </h2>

            <span className="text-[12px] text-[#777]">
              ({itemCount})
            </span>
          </div>

          <button
            type="button"
            onClick={() => dispatch(closeCart())}
            aria-label="Close cart"
            className="p-1 transition hover:text-[#DA291C]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag
                size={34}
                strokeWidth={1.2}
                className="mb-4 text-[#999]"
              />

              <p className="text-[15px] font-medium">
                Your cart is empty
              </p>

              <p className="mt-1 text-[12px] text-[#777]">
                Add a product to see it here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.variantId || "default"}`}
                  className="flex gap-3 border-b border-[#eee] pb-5"
                >
                  {/* Product Image */}
                  <div className="flex h-[78px] w-[78px] shrink-0 items-center justify-center bg-[#f7f7f7]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={78}
                      height={78}
                      unoptimized
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <p className="line-clamp-2 text-[13px] font-medium">
                        {item.name}
                      </p>
                      {item.packName && (
                        <p className="mt-1 text-[12px] text-[#777]">
                          {item.packName} Pack
                        </p>
                      )}
                    

                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              id: item.id,
                              variantId: item.variantId,
                              quantity: 0,
                            })
                          )
                        }
                        aria-label={`Remove ${item.name}`}
                        className="shrink-0 text-[#888] transition hover:text-[#DA291C]"
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>

                    <p className="mt-2 text-[15px] text-[#555]">
                      ₹{Number(item.price || 0).toFixed(2)}
                    </p>

                      {item.colorName && (
                        <p className="mt-1 text-[12px] text-[#222121] capitalize">
                          Color : {item.colorName}
                        </p>
                      )}

                    {item.outOfStock && (
                      <p className="mt-1 text-[11px] font-semibold text-[#DA291C]">
                        Out of stock — remove this item to continue
                      </p>
                    )}
                    {!item.outOfStock && item.stockLimitExceeded && (
                      <p className="mt-1 text-[11px] font-semibold text-[#DA291C]">
                        Only {item.availableStock} available; reduce the
                        quantity to continue
                      </p>
                    )}

                    {/* Quantity */}
                    <div className="mt-2 flex h-[28px] w-[86px] items-center border border-[#ccc]">
                      <button
                        type="button"
                        disabled={item.outOfStock}
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              id: item.id,
                              variantId: item.variantId,
                              quantity: item.quantity - 1,
                            })
                          )
                        }
                        aria-label="Decrease quantity"
                        className="flex h-full w-[28px] items-center justify-center transition hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus size={12} />
                      </button>

                      <span className="flex-1 text-center text-[12px]">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              id: item.id,
                              variantId: item.variantId,
                              quantity: item.quantity + 1,
                            })
                          )
                        }
                        aria-label="Increase quantity"
                        className="flex h-full w-[28px] items-center justify-center transition hover:bg-[#f5f5f5]"
                      >
                        <Plus size={12} />
                      </button>
                    </div>


                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Summary */}
        <div className="border-t border-[#e5e5e5] bg-white px-6 py-4">
          <div className="mb-4 flex items-center justify-between text-[15px] font-semibold">
            <span>Subtotal</span>

            <span>
              ₹{subtotal.toFixed(2)}
            </span>
          </div>

          <Link
            href="/cart"
            onClick={() => dispatch(closeCart())}
            className="block"
          >
            <button
              type="button"
              disabled={
                !cart.length ||
                cart.some(
                  (item) => item.outOfStock || item.stockLimitExceeded,
                )
              }
              className="h-[48px] w-full bg-black text-[12px] font-semibold uppercase tracking-[0.08em] text-white  transition hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:bg-[#ddd]"
            >
              {cart.some((item) => item.outOfStock || item.stockLimitExceeded)
                ? "Resolve stock limits"
                : "Checkout"}
            </button>
          </Link>
        </div>
      </aside>
    </>
  );
}