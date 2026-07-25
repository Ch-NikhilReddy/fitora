import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/store/useStore";
import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/LoadingStates";
import { Heart } from "lucide-react";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist } = useStore();
  const { data: products, isLoading } = useProducts();

  const wishlistedProducts = products?.filter((p) => wishlist.includes(p.id)) || [];

  return (
    <div className="bg-[var(--cream)] min-h-screen pt-24 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="reveal-up mb-6 flex items-center gap-3 sm:mb-10 sm:gap-4">
          <Heart className="w-8 h-8 sm:w-10 sm:h-10 text-[var(--crimson)] fill-[var(--crimson)]" />
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl text-[var(--maroon)]">
            Your Wishlist
          </h1>
        </div>

        {isLoading ? (
          <ProductGridSkeleton count={4} className="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" />
        ) : wishlistedProducts.length === 0 ? (
          <div className="reveal-up mx-auto max-w-2xl rounded-3xl border border-[var(--ink)]/10 bg-white p-12 text-center shadow-sm">
            <Heart className="w-16 h-16 text-[var(--ink)]/20 mx-auto mb-6" />
            <h2 className="font-display text-3xl text-[var(--crimson)] mb-4">Nothing here yet</h2>
            <p className="text-[var(--ink)]/70 mb-8">
              Save your favorite nuts and dry fruits by clicking the heart icon on any product page.
            </p>
            <Link
              to="/shop"
              className="interactive-pop inline-flex h-12 items-center gap-2 rounded-full bg-[var(--amber)] px-8 font-bold text-[var(--maroon)] shadow-xl hover:scale-[1.03]"
            >
              Explore the Harvest
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistedProducts.map((p, index) => (
              <ProductCard key={p.id} p={p} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
