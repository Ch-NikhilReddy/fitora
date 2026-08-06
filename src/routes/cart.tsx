import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/store/useStore";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { productCartKey, useProducts } from "@/hooks/useProducts";
import { estimatedDelivery, FREE_DELIVERY_THRESHOLD } from "@/lib/commerce";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const { cart, updateQuantity, removeFromCart, user } = useStore();
  const { data: liveProducts } = useProducts();

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const delivery = estimatedDelivery(subtotal);
  const total = subtotal + delivery;
  const unavailableItems = cart.filter((item) => {
    const liveProduct = liveProducts?.find((product) => product.id === item.product.id);
    return liveProduct ? !liveProduct.isActive || liveProduct.stockQuantity < item.quantity : false;
  });

  return (
    <div className="bg-[var(--cream)] min-h-screen pt-24 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h1 className="reveal-up mb-6 font-display text-3xl text-[var(--maroon)] sm:mb-10 sm:text-5xl md:text-6xl">
          Your Cart
        </h1>

        {cart.length === 0 ? (
          <div className="reveal-up rounded-2xl border border-[var(--ink)]/10 bg-white p-8 text-center shadow-sm sm:rounded-3xl sm:p-12">
            <div className="w-20 h-20 bg-[var(--sand)] rounded-full grid place-items-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 text-[var(--amber)]" />
            </div>
            <h2 className="font-display text-3xl text-[var(--crimson)] mb-4">Your bowl is empty</h2>
            <p className="text-[var(--ink)]/70 mb-8 max-w-md mx-auto">
              Looks like you haven't added any premium nuts or dry fruits to your cart yet. Let's
              fix that!
            </p>
            <Link
              to="/shop"
              className="interactive-pop inline-flex h-12 items-center gap-2 rounded-full bg-[var(--amber)] px-8 font-bold text-[var(--maroon)] shadow-xl hover:scale-[1.03]"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 sm:gap-10">
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, index) => {
                const cartKey = productCartKey(item.product);
                const liveProduct = liveProducts?.find((product) => product.id === item.product.id);
                const availableStock =
                  liveProduct?.stockQuantity ??
                  item.product.stockQuantity ??
                  Number.MAX_SAFE_INTEGER;
                return (
                  <div
                    key={cartKey}
                    style={{ animationDelay: `${index * 70}ms` }}
                    className="reveal-up hover-lift flex gap-3 rounded-xl border border-[var(--ink)]/10 bg-white p-3 shadow-sm sm:gap-4 sm:rounded-2xl sm:p-4 md:gap-6"
                  >
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-[var(--sand)] rounded-xl shrink-0 overflow-hidden relative">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="absolute inset-0 w-full h-full object-contain p-2 md:p-4 drop-shadow-md"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h3 className="font-display text-xl md:text-2xl text-[var(--maroon)]">
                            {item.product.name}
                          </h3>
                          <p className="text-xs md:text-sm text-[var(--ink)]/60 font-medium">
                            {item.product.tagline}
                          </p>
                          {item.product.selectedWeight && (
                            <p className="mt-1 inline-flex rounded-full bg-[var(--sand)] px-2 py-0.5 text-[10px] font-bold text-[var(--maroon)]">
                              Pack: {item.product.selectedWeight}
                            </p>
                          )}
                        </div>
                        <div className="font-display text-xl md:text-2xl text-[var(--crimson)]">
                          ₹{(item.product.price * item.quantity).toFixed(2)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center bg-[var(--cream)] rounded-full border border-[var(--ink)]/10">
                          <button
                            onClick={() => updateQuantity(cartKey, item.quantity - 1)}
                            className="interactive-pop grid h-8 w-8 place-items-center text-[var(--ink)]/60 hover:text-[var(--maroon)] md:h-10 md:w-10"
                          >
                            <Minus className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          </button>
                          <span className="w-8 md:w-10 text-center font-bold text-sm md:text-base">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => {
                              if (item.quantity < availableStock) {
                                updateQuantity(cartKey, item.quantity + 1);
                              }
                            }}
                            disabled={item.quantity >= availableStock}
                            className="interactive-pop grid h-8 w-8 place-items-center text-[var(--ink)]/60 hover:text-[var(--maroon)] disabled:opacity-30 md:h-10 md:w-10"
                          >
                            <Plus className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(cartKey)}
                          className="interactive-pop flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />{" "}
                          <span className="hidden md:inline">Remove</span>
                        </button>
                      </div>
                    </div>
                    {availableStock < item.quantity && (
                      <div className="self-center rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                        Only {availableStock} available
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div>
              <div className="reveal-up sticky top-24 rounded-2xl border border-[var(--ink)]/10 bg-white p-5 shadow-sm sm:top-32 sm:rounded-3xl sm:p-6">
                <h3 className="font-display text-2xl sm:text-3xl text-[var(--maroon)] mb-4 sm:mb-6">
                  Order Summary
                </h3>

                <div className="space-y-3 text-sm font-medium text-[var(--ink)]/80 mb-6 border-b border-[var(--ink)]/10 pb-6">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span>
                      {delivery === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        `₹${delivery.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  {delivery > 0 && (
                    <div className="text-xs text-[var(--crimson)] bg-[var(--crimson)]/10 px-3 py-2 rounded-lg mt-2">
                      Add ₹{(FREE_DELIVERY_THRESHOLD - subtotal).toFixed(2)} more for free delivery!
                    </div>
                  )}
                  <div className="mt-3 rounded-lg border border-[var(--amber)]/30 bg-[var(--amber)]/10 px-3 py-2 text-xs font-semibold text-[var(--maroon)]">
                    Note:Free delivery for orders within 10km
                  </div>
                </div>

                <div className="flex justify-between items-center mb-8">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-display text-3xl sm:text-4xl text-[var(--crimson)]">
                    ₹{total.toFixed(2)}
                  </span>
                </div>

                {unavailableItems.length > 0 ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-600">
                    Update or remove unavailable items before checkout.
                  </div>
                ) : (
                  <Link
                    to={user ? "/checkout/address" : "/login"}
                    className="interactive-pop flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--crimson)] text-base font-bold text-[var(--cream)] shadow-xl hover:scale-[1.03] sm:h-14 sm:text-lg"
                  >
                    Proceed to Checkout <ArrowRight className="w-5 h-5" />
                  </Link>
                )}

                <p className="text-center text-xs text-[var(--ink)]/50 mt-4 font-medium">
                  Checkout is completed via WhatsApp.
                  <br />
                  No payment required now.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
