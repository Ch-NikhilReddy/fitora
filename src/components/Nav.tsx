import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  Menu,
  ArrowRight,
  X,
  Home,
  ShoppingBag as ShopIcon,
  User,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useProducts } from "@/hooks/useProducts";
import { searchProducts } from "@/lib/product-search";

export function Nav({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: products = [] } = useProducts();
  const suggestions = searchQuery.trim() ? searchProducts(products, searchQuery).slice(0, 5) : [];
  const onDark = tone === "dark";
  const currentUser = useStore((state) => state.user);
  const isAdmin = currentUser?.role === "admin";
  const cartCount = useStore((state) => state.cart.reduce((sum, item) => sum + item.quantity, 0));

  return (
    <>
      <header
        className={`nav-drop fixed top-0 left-0 right-0 z-50 shadow-sm backdrop-blur-md transition-colors ${onDark ? "bg-[var(--crimson)]/95 text-[var(--cream)] border-b border-white/10" : "bg-[var(--cream)]/95 text-[var(--ink)] border-b border-[var(--ink)]/10"}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1 flex items-center justify-between">
          <Link to="/" className={`${isSearchOpen ? "hidden sm:block" : "block"} shrink-0`}>
            <img
              src="/logo1.webp"
              alt="Fitora Logo"
              className="h-10 max-w-[120px] object-contain drop-shadow-md transition-transform duration-300 hover:scale-[1.03] sm:h-12 sm:max-w-[280px] md:h-14"
            />
          </Link>
          {isSearchOpen ? (
            <form
              action="/search"
              onSubmit={() => setIsSearchOpen(false)}
              className={`relative mx-2 flex flex-1 animate-in items-center gap-2 rounded-full border px-3 py-2 duration-200 fade-in-0 zoom-in-95 sm:mx-4 sm:max-w-xl sm:gap-3 sm:px-5 md:mx-8 ${onDark ? "bg-white/10 border-white/20 text-white focus-within:bg-white focus-within:text-[var(--ink)]" : "bg-black/5 border-black/10 text-[var(--ink)] focus-within:bg-white focus-within:border-[var(--amber)]"}`}
            >
              <Search className="w-4 h-4 opacity-60 shrink-0" />
              <input
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                type="text"
                placeholder="Search harvest..."
                className="flex-1 bg-transparent border-none outline-none placeholder-current opacity-80 focus:opacity-100 text-sm sm:text-base min-w-0"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="interactive-pop shrink-0 p-1 opacity-60 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
              {searchQuery.trim() && (
                <div className="absolute top-[calc(100%+10px)] right-0 left-0 overflow-hidden rounded-2xl border border-[var(--ink)]/10 bg-white p-2 text-[var(--ink)] shadow-2xl animate-in fade-in-0 slide-in-from-top-2 duration-200">
                  {suggestions.length ? (
                    <>
                      <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-[var(--ink)]/45">
                        Matching products
                      </div>
                      {suggestions.map((product) => (
                        <Link
                          key={product.id}
                          to="/product/$productId"
                          params={{ productId: product.id }}
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="interactive-pop flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-[var(--sand)]/50"
                        >
                          <img
                            src={product.image}
                            alt=""
                            className="w-10 h-10 rounded-lg bg-[var(--sand)] object-contain p-1"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-[var(--maroon)] truncate">
                              {product.name}
                            </span>
                            <span className="block text-xs text-[var(--ink)]/55 truncate">
                              {product.category} · {product.tagline}
                            </span>
                          </span>
                          <span className="text-sm font-bold text-[var(--crimson)]">
                            ₹{(product.weightOptions?.[0]?.price ?? product.price).toFixed(0)}
                          </span>
                        </Link>
                      ))}
                      <button
                        type="submit"
                        className="interactive-pop mt-1 w-full rounded-xl bg-[var(--crimson)] px-3 py-2.5 text-xs font-bold text-white hover:scale-[1.01]"
                      >
                        View all matches for “{searchQuery}”
                      </button>
                    </>
                  ) : (
                    <div className="px-4 py-5 text-sm text-center text-[var(--ink)]/60">
                      No matching products yet
                    </div>
                  )}
                </div>
              )}
            </form>
          ) : (
            <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-semibold">
              {[
                { label: "Home", to: "/" as const },
                { label: "Shop", to: "/shop" as const },
                ...(isAdmin ? [{ label: "Admin Dashboard", to: "/admin" as const }] : []),
              ].map(({ label, to }) => (
                <Link
                  key={label}
                  to={to}
                  className={
                    label === "Admin Dashboard"
                      ? "interactive-pop rounded-full bg-[var(--crimson)] px-4 py-2 text-white shadow-sm hover:bg-[var(--maroon)]"
                      : "interactive-pop opacity-80 hover:opacity-100"
                  }
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2">
            {!isSearchOpen && (
              <button
                onClick={() => setIsSearchOpen(true)}
                className={`interactive-pop grid h-9 w-9 place-items-center rounded-full sm:h-10 sm:w-10 ${onDark ? "hover:bg-white/10" : "hover:bg-black/5"}`}
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
            <Link
              to="/cart"
              className={`interactive-pop relative h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--amber)] pr-3 pl-3 text-xs font-bold text-[var(--maroon)] shadow-lg hover:scale-[1.03] sm:h-11 sm:gap-2 sm:pr-5 sm:pl-4 sm:text-sm ${isSearchOpen ? "hidden sm:inline-flex" : "inline-flex"}`}
            >
              Cart
              {cartCount > 0 && (
                <span className="cart-badge-pulse grid h-4 min-w-4 place-items-center rounded-full bg-[var(--crimson)] px-1 text-[10px] leading-none font-bold text-white sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-[11px]">
                  {cartCount}
                </span>
              )}
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
            <Link
              to="/profile"
              aria-label="Open profile"
              title="Profile"
              className={`interactive-pop hidden h-9 w-9 shrink-0 place-items-center rounded-full border sm:grid sm:h-11 sm:w-11 ${
                onDark
                  ? "border-white/20 hover:bg-white/10 text-white"
                  : "border-[var(--ink)]/15 hover:bg-[var(--sand)] text-[var(--maroon)]"
              }`}
            >
              <User className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </Link>
            <button
              onClick={() => setIsMenuOpen(true)}
              className={`interactive-pop grid h-9 w-9 place-items-center rounded-full sm:h-10 sm:w-10 md:hidden ${onDark ? "hover:bg-white/10" : "hover:bg-black/5"}`}
              aria-label="Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
          <div className="absolute top-0 right-0 w-72 h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-5 border-b border-[var(--ink)]/10">
              <span className="font-display text-xl text-[var(--maroon)]">Menu</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="interactive-pop grid h-9 w-9 place-items-center rounded-full hover:bg-[var(--ink)]/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {[
                { label: "Home", to: "/", icon: <Home className="w-5 h-5" /> },
                { label: "Shop", to: "/shop", icon: <ShopIcon className="w-5 h-5" /> },
                { label: "Profile", to: "/profile", icon: <User className="w-5 h-5" /> },
                ...(isAdmin
                  ? [
                      {
                        label: "Admin Dashboard",
                        to: "/admin",
                        icon: <ShieldCheck className="w-5 h-5" />,
                      },
                    ]
                  : []),
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setIsMenuOpen(false)}
                  className="interactive-pop flex items-center gap-3 rounded-xl px-4 py-3.5 font-semibold text-[var(--ink)]/80 hover:bg-[var(--sand)]/60 hover:text-[var(--maroon)]"
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="p-4 border-t border-[var(--ink)]/10">
              <Link
                to="/cart"
                onClick={() => setIsMenuOpen(false)}
                className="interactive-pop flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--amber)] font-bold text-[var(--maroon)] shadow-md hover:scale-[1.02]"
              >
                View Cart
                {cartCount > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-[var(--crimson)] text-white text-[11px] font-bold grid place-items-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
