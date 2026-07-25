import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { HarvestLoadingPanel } from "@/components/LoadingStates";
import { useState, useEffect } from "react";
import { useAddresses, type Address } from "@/hooks/useAddresses";
import { MapPin, ArrowRight, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/checkout/address")({
  component: AddressPage,
});

function AddressPage() {
  const navigate = useNavigate();
  const { addresses, addAddress, isAdding, isLoading } = useAddresses();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  // Set default selection when addresses load
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      setSelectedAddressId(addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  const [formData, setFormData] = useState<Partial<Address>>({
    fullName: "",
    phone: "",
    house: "",
    street: "",
    area: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });

  const handleSaveAndContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    const newAddress: Omit<Address, "id"> = {
      fullName: formData.fullName!,
      phone: formData.phone!,
      house: formData.house!,
      street: formData.street!,
      area: formData.area!,
      landmark: formData.landmark,
      city: formData.city!,
      state: formData.state!,
      pincode: formData.pincode!,
      notes: formData.notes,
    };

    try {
      const saved = await addAddress(newAddress);
      navigate({ to: "/checkout/summary", search: { addressId: saved.id } });
    } catch (error) {
      console.error("Failed to save address", error);
    }
  };

  const handleContinueWithSaved = () => {
    if (selectedAddressId) {
      navigate({ to: "/checkout/summary", search: { addressId: selectedAddressId } });
    }
  };

  const inputClass =
    "w-full bg-white border border-[var(--ink)]/10 rounded-xl px-4 py-3 outline-none focus:border-[var(--amber)] focus:ring-2 focus:ring-[var(--amber)]/20 transition";

  return (
    <div className="bg-[var(--cream)] min-h-screen pt-24 sm:pt-32 pb-16 sm:pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <button
          onClick={() => navigate({ to: "/cart" })}
          className="interactive-pop mb-8 flex items-center gap-2 text-sm font-bold text-[var(--ink)]/60 hover:text-[var(--maroon)]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Cart
        </button>

        <h1 className="reveal-up mb-6 font-display text-3xl text-[var(--maroon)] sm:mb-10 sm:text-4xl md:text-5xl">
          Where to?
        </h1>

        {isLoading ? (
          <HarvestLoadingPanel message="Loading addresses" className="py-12" />
        ) : (
          addresses.length > 0 && (
            <div className="reveal-up mb-12">
              <h2 className="text-sm font-bold text-[var(--ink)]/50 uppercase tracking-wider mb-4">
                Saved Addresses
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {addresses.map((addr, index) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    style={{ animationDelay: `${index * 70}ms` }}
                    className={`interactive-pop reveal-up cursor-pointer rounded-xl border-2 p-4 sm:rounded-2xl sm:p-5 ${selectedAddressId === addr.id ? "border-[var(--crimson)] bg-white shadow-md" : "border-[var(--ink)]/10 bg-white/50 hover:bg-white"}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-bold text-[var(--maroon)]">{addr.fullName}</span>
                      {selectedAddressId === addr.id && (
                        <div className="w-5 h-5 rounded-full bg-[var(--crimson)] text-white grid place-items-center">
                          <MapPin className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-[var(--ink)]/70 leading-relaxed">
                      {addr.house}, {addr.street}
                      <br />
                      {addr.area}, {addr.city}
                      <br />
                      {addr.state} {addr.pincode}
                    </p>
                    <p className="text-sm text-[var(--ink)]/50 mt-2 font-medium">{addr.phone}</p>
                  </div>
                ))}
              </div>

              {selectedAddressId && (
                <button
                  onClick={handleContinueWithSaved}
                  className="interactive-pop mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--crimson)] text-base font-bold text-[var(--cream)] shadow-xl hover:scale-[1.03] sm:mt-6 sm:h-14 sm:text-lg"
                >
                  Deliver Here <ArrowRight className="w-5 h-5" />
                </button>
              )}

              <div className="flex items-center gap-4 my-8">
                <div className="flex-1 h-px bg-[var(--ink)]/10" />
                <span className="text-xs font-bold text-[var(--ink)]/40 uppercase tracking-widest">
                  OR Add New
                </span>
                <div className="flex-1 h-px bg-[var(--ink)]/10" />
              </div>
            </div>
          )
        )}

        <div className="reveal-up rounded-2xl border border-[var(--ink)]/10 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-6 md:p-10">
          <h2 className="font-display text-2xl sm:text-3xl text-[var(--maroon)] mb-6 sm:mb-8">
            New Delivery Address
          </h2>
          <form onSubmit={handleSaveAndContinue} className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  House / Flat No. *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, house: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  Street Name *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  Area / Locality *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  City *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  State *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                  Pincode *
                </label>
                <input
                  required
                  type="text"
                  className={inputClass}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--ink)]/60 uppercase tracking-wider mb-2">
                Delivery Notes (Optional)
              </label>
              <textarea
                rows={3}
                className={inputClass}
                placeholder="e.g. Leave at the front door"
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={isAdding}
              className="interactive-pop mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--crimson)] text-base font-bold text-[var(--cream)] shadow-xl hover:scale-[1.03] disabled:opacity-70 disabled:hover:scale-100 sm:h-14 sm:text-lg"
            >
              {isAdding ? "Saving..." : "Save & Continue"} <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
