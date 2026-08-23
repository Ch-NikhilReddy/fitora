import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type DiscountPreview = {
  couponCode: string | null;
  discountType: "percentage" | "first_order" | null;
  discountValue: number;
  discountAmount: number;
  firstOrderEligible: boolean;
  couponApplied: boolean;
};

export type Coupon = {
  id: string;
  code: string;
  discountType: "percentage";
  discountValue: number;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number;
  minimumOrderAmount: number;
};

function mapCoupon(row: Record<string, unknown>): Coupon {
  return {
    id: row.id as string,
    code: row.code as string,
    discountType: "percentage",
    discountValue: Number(row.discount_value),
    isActive: Boolean(row.is_active),
    startsAt: row.starts_at as string | null,
    expiresAt: row.expires_at as string | null,
    usageLimit: row.usage_limit == null ? null : Number(row.usage_limit),
    usedCount: Number(row.used_count),
    perUserLimit: Number(row.per_user_limit),
    minimumOrderAmount: Number(row.minimum_order_amount),
  };
}

export function useDiscountPreview(subtotal: number, couponCode: string) {
  return useQuery({
    queryKey: ["discount-preview", subtotal, couponCode.trim().toUpperCase()],
    enabled: subtotal >= 0,
    queryFn: async (): Promise<DiscountPreview> => {
      // Always send p_coupon_code (even as null) so PostgREST doesn't see
      // ambiguous overloads and throw "Cannot coerce the result".
      const trimmed = couponCode.trim() || null;
      const params: Record<string, unknown> = { p_subtotal: subtotal, p_coupon_code: trimmed };

      const result = await supabase.rpc("get_checkout_discount", params);
      console.log("DISCOUNT RPC RESULT:", result);
      console.log("DISCOUNT RPC DATA:", result.data);
      console.log("DISCOUNT RPC ERROR:", result.error);
      const { data, error } = result;
      if (error) throw error;
      if (!data) throw new Error("Could not compute discount preview.");
      // PostgREST may return jsonb as the object directly or wrapped in
      // an array depending on the server version — unwrap if needed.
      const row = Array.isArray(data) ? data[0] : data;
      return row as DiscountPreview;
    },
    staleTime: 0,
  });
}

export function useAdminCoupons() {
  return useQuery({
    queryKey: ["admin-coupons"],
    queryFn: async () => {
      const { data, error } = await supabase.from("coupons").select("*").order("created_at");
      if (error) throw error;
      return data.map((row) => mapCoupon(row as Record<string, unknown>));
    },
  });
}

export type CouponInput = Omit<Coupon, "id" | "usedCount" | "discountType">;

function toRow(input: CouponInput) {
  return {
    code: input.code.trim().toUpperCase(),
    discount_type: "percentage",
    discount_value: input.discountValue,
    is_active: input.isActive,
    starts_at: input.startsAt || null,
    expires_at: input.expiresAt || null,
    usage_limit: input.usageLimit,
    per_user_limit: input.perUserLimit,
    minimum_order_amount: input.minimumOrderAmount,
  };
}

export function useCouponMutations() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
  const create = useMutation({ mutationFn: async (input: CouponInput) => { const { error } = await supabase.from("coupons").insert(toRow(input)); if (error) throw error; }, onSuccess: refresh });
  const update = useMutation({ mutationFn: async ({ id, input }: { id: string; input: CouponInput }) => { const { error } = await supabase.from("coupons").update(toRow(input)).eq("id", id); if (error) throw error; }, onSuccess: refresh });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from("coupons").delete().eq("id", id); if (error) throw error; }, onSuccess: refresh });
  return { create, update, remove };
}