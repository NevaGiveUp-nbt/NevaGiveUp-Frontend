"use client"

import { getGuestCartSnapshot, subscribeGuestCart } from "@/lib/guest-cart";
import { guestCartSchema } from "@/schemas/cart.schema";
import { useMemo, useSyncExternalStore } from "react";

const getServerSnapshot = () => "[]";

export function useGuestCart(){
    const snapshot = useSyncExternalStore(subscribeGuestCart, getGuestCartSnapshot, getServerSnapshot)

    const result = useMemo(()=>{
        try{
            const items = guestCartSchema.parse(JSON.parse(snapshot)).filter(item => !item.syncUserId)

            return {
                items,
                isError: false
            }
        }
        catch{
            return {
                items: [],
                isError: true
            }
        }
    },[snapshot])

    return {
        items: result.items,
        totalItems: result.items.length,
        isError: result.isError
    }
}
