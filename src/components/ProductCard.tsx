import { Plus, Check, Minus, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Product, productCartKey } from "@/hooks/useProducts";
import { useStore } from "@/store/useStore";
import { useState } from "react";

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { addToCart, updateQuantity, removeFromCart, cart } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const [showVariantPicker, setShowVariantPicker] = useState(false);

  const defaultOption = p.weightOptions?.[0];
  const hasMultipleVariants = (p.weightOptions?.length ?? 0) > 1;
  const cartProduct = defaultOption
    ? {
        ...p,
        price: defaultOption.price,
        originalPrice: defaultOption.originalPrice,
        selectedWeight: defaultOption.weight,
      }
    : p;
  const cartKey = productCartKey(cartProduct);
  const cartItem = cart.find((item) => productCartKey(item.product) === cartKey);
  const quantity = cartItem ? cartItem.quantity : 0;
  const variantCartQuantity = cart
    .filter((item) => item.product.id === p.id)
    .reduce((total, item) => total + item.quantity, 0);
  const isOutOfStock = p.stockQuantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    if (hasMultipleVariants) {
      setShowVariantPicker(true);
      return;
    }
    addToCart(cartProduct, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleVariantAdd = (
    e: React.MouseEvent,
    option: NonNullable<Product["weightOptions"]>[number],
  ) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(
      {
        ...p,
        price: option.price,
        originalPrice: option.originalPrice,
        selectedWeight: option.weight,
      },
      1,
    );
    setShowVariantPicker(false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <Link
      to="/product/$productId"
      params={{ productId: p.id }}
      style={{ animationDelay: `${Math.min(index, 9) * 55}ms` }}
      className="group card-shine reveal-up hover-lift relative block overflow-hidden rounded-2xl border border-[var(--ink)]/8 bg-white hover:border-[var(--amber)]/50 hover:shadow-[var(--shadow-3d)] sm:rounded-3xl"
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-[var(--sand)] via-[#fce5b8] to-[var(--amber)]/40">
        {p.badge && (
          <span className="star-pop absolute top-3 left-3 z-10 rounded-full bg-[var(--crimson)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--cream)] sm:top-4 sm:left-4 sm:px-2.5 sm:py-1 sm:text-[10px]">
            {p.badge}
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 px-2.5 py-1 rounded-full bg-[var(--ink)] text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
            Sold out
          </span>
        )}
        {p.imagePending ? (
          <div className="absolute inset-0 grid place-items-center p-8" aria-hidden="true">
            <div className="shimmer-surface h-2/3 w-2/3 rounded-full" />
          </div>
        ) : (
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain p-6 drop-shadow-2xl transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-110 group-hover:rotate-3 sm:p-8"
          />
        )}
      </div>
      <div className="p-3 sm:p-5">
        <div className="min-w-0">
          <div className="font-display text-lg sm:text-2xl leading-tight truncate text-[var(--maroon)]">
            {p.name}
          </div>
          <div className="text-[10px] sm:text-xs text-[var(--ink)]/60 mt-0.5 truncate font-medium">
            {p.tagline}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
          <div className="flex flex-col items-end mr-0.5 sm:mr-1">
            {cartProduct.originalPrice && (
              <div className="text-[9px] sm:text-[10px] text-[var(--ink)]/40 line-through font-bold leading-none mb-0.5">
                ₹{cartProduct.originalPrice.toFixed(2)}
              </div>
            )}
            <div className="font-display text-lg sm:text-2xl text-[var(--crimson)] leading-none">
              ₹{cartProduct.price.toFixed(2)}
            </div>
            {defaultOption && (
              <div className="text-[9px] sm:text-[10px] text-[var(--ink)]/55 font-bold mt-1">
                {p.weightOptions?.length} variant{p.weightOptions?.length === 1 ? "" : "s"}
              </div>
            )}
          </div>
          {hasMultipleVariants ? (
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label={`Choose a variant for ${p.name}`}
              className={`interactive-pop relative grid h-10 w-10 shrink-0 place-items-center rounded-full shadow-md hover:scale-110 ${
                justAdded
                  ? "bg-green-600 text-white"
                  : isOutOfStock
                    ? "bg-[var(--ink)]/20 text-[var(--ink)]/40 cursor-not-allowed"
                    : "bg-[var(--crimson)] text-[var(--cream)]"
              }`}
            >
              {justAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {variantCartQuantity > 0 && (
                <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-[var(--amber)] px-1 text-[9px] font-black text-[var(--maroon)]">
                  {variantCartQuantity}
                </span>
              )}
            </button>
          ) : quantity > 0 ? (
            <div className="flex items-center bg-white rounded-full border border-[var(--ink)]/10 shadow-sm h-10 px-1">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (quantity === 1) {
                    removeFromCart(cartKey);
                  } else {
                    updateQuantity(cartKey, quantity - 1);
                  }
                }}
                className="interactive-pop grid h-8 w-8 place-items-center text-[var(--ink)]/60 hover:text-[var(--maroon)]"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center font-bold text-sm text-[var(--ink)]">
                {quantity}
              </span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  updateQuantity(cartKey, quantity + 1);
                }}
                disabled={quantity >= p.stockQuantity}
                className="interactive-pop grid h-8 w-8 place-items-center text-[var(--ink)]/60 hover:text-[var(--maroon)] disabled:opacity-30"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label={`Add ${p.name} to cart`}
              className={`interactive-pop grid h-10 w-10 shrink-0 place-items-center rounded-full shadow-md hover:scale-110 ${
                justAdded
                  ? "bg-green-600 text-white"
                  : isOutOfStock
                    ? "bg-[var(--ink)]/20 text-[var(--ink)]/40 cursor-not-allowed"
                    : "bg-[var(--crimson)] text-[var(--cream)]"
              }`}
            >
              {justAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
      {showVariantPicker && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Choose a variant for ${p.name}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="absolute inset-0 z-30 flex flex-col bg-white/95 p-4 backdrop-blur-sm sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-display text-xl text-[var(--maroon)] sm:text-2xl">
                Choose a variant
              </div>
              <div className="mt-0.5 truncate text-xs font-medium text-[var(--ink)]/55">
                {p.name}
              </div>
            </div>
            <button
              type="button"
              aria-label="Close variant picker"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowVariantPicker(false);
              }}
              className="interactive-pop grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--ink)]/10 bg-[var(--cream)] text-[var(--ink)]/60"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex-1 space-y-2 overflow-y-auto">
            {p.weightOptions?.map((option) => {
              const optionKey = productCartKey({ id: p.id, selectedWeight: option.weight });
              const optionQuantity =
                cart.find((item) => productCartKey(item.product) === optionKey)?.quantity ?? 0;

              return (
                <button
                  key={option.weight}
                  type="button"
                  onClick={(e) => handleVariantAdd(e, option)}
                  className="interactive-pop flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--ink)]/10 bg-[var(--cream)] px-3 py-3 text-left hover:border-[var(--amber)] hover:bg-[var(--sand)]"
                >
                  <span>
                    <span className="block text-sm font-bold text-[var(--maroon)]">
                      {option.weight}
                    </span>
                    {optionQuantity > 0 && (
                      <span className="mt-0.5 block text-[10px] font-bold text-green-700">
                        {optionQuantity} in cart
                      </span>
                    )}
                  </span>
                  <span className="text-right">
                    {option.originalPrice && (
                      <span className="block text-[9px] font-bold text-[var(--ink)]/35 line-through">
                        ₹{option.originalPrice.toFixed(2)}
                      </span>
                    )}
                    <span className="font-display text-lg text-[var(--crimson)]">
                      ₹{option.price.toFixed(2)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Link>
  );
}
