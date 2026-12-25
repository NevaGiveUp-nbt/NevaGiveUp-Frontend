import { z } from "zod";

export const GUEST_CART_KEY = "nevagiveup_guest_cart";

export const GUEST_CART_EVENT = "nevagiveup:guest-cart";

export const guestCartItemSchema = z.object({
    courseId: z.uuidv4(),

    priceAtAddition: z.string().regex(/^[1-9]\d{0,9}$/),

    addedAt: z.iso.datetime(),
    // Giữ quyền thử lại cho đúng tài khoản nếu phiên thay đổi giữa lúc gộp.
    syncUserId: z.string().min(1).optional(),
});

export type GuestCartItem = z.infer<
    typeof guestCartItemSchema
>;

export const guestCartSchema = guestCartItemSchema.array();
