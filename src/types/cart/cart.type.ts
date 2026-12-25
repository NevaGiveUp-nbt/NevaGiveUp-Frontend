export type CartItem = {
    courseId: string;
} & (
        | {
            isAvailable: false;
            unavailableReason: string;
        }
        | {
            isAvailable: true;
            unavailableReason: null;

            title: string;
            slug: string;
            thumbnail: string | null;
            instructorName: string;

            averageRating: number;
            reviewCount: number;
            level: string;

            originalPrice: string;
            finalPrice: string;
            discountAmount: string;
            discountPercent: number;

            priceAtAddition?: string;
            hasPriceChanged?: boolean;
        }
    )

export interface CartSummary {
    subtotal: string;
    totalAmount: string;
    discountAmount: string;
    discountPercent: number;
    currency: "VND";
}

export interface CartResponse {
    totalItems: number;
    availableItems: number;
    items: CartItem[];
    summary: CartSummary;
}

export interface AddCartItemResponse {
    courseId: string;
    added: boolean;
}

export interface RemoveCartItemResponse {
    courseId: string;
    removed: boolean;
}

export interface MergeCartResponse{
    addedCount: number;
    duplicateCount: number;
    skippedItems: {
        courseId: string;
        reason: string;
    }[]
    cart: CartResponse
}