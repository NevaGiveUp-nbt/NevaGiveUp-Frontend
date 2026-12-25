import { GUEST_CART_EVENT, GUEST_CART_KEY, type GuestCartItem, guestCartItemSchema, guestCartSchema } from "@/schemas/cart.schema";

//Đọc localStorage → Chưa có dữ liệu → [] → JSON.parse() → Zod validation → GuestCartItem[]
function readStoredItems(): GuestCartItem[] {
    const raw = window.localStorage.getItem(GUEST_CART_KEY)

    if (raw === null) {
        return [];
    }

    return guestCartSchema.parse(JSON.parse(raw))
}
//Hàm này chỉ lấy những khóa học chưa được tài khoản nào tiếp nhận (chưa thuộc lượt đồng bộ nào)
export function readGuestCart() {
    return readStoredItems().filter(item => !item.syncUserId);
}

//hàm lưu giỏ hàng
function saveGuestCart(items: GuestCartItem[]) {
    if (items.length === 0) {
        window.localStorage.removeItem(GUEST_CART_KEY);
    }
    else {
        window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
    }

    //để thông báo cho các component đang theo dõi giỏ hàng trong cùng tab
    window.dispatchEvent(new Event(GUEST_CART_EVENT))
}

//hàm thêm khóa học vào giỏ hàng
export function addGuestItem(courseId: string, price: number): boolean {
    const items = readStoredItems();

    //khóa học đã tồn tại trong giỏ
    const exists = items.some((item) => !item.syncUserId && item.courseId === courseId)
    if (exists) {
        return false;
    }

    const newItem = guestCartItemSchema.parse({
        courseId,
        priceAtAddition: String(price),
        addedAt: new Date().toISOString()
    })

    saveGuestCart([newItem, ...items]);

    return true;
}

//hàm xóa khóa học khỏi giỏ hàng
export function removeGuestItem(courseId: string) {
    const items = readStoredItems();

    const updatedItems = items.filter((item) =>
        item.syncUserId //true
        || item.courseId !== courseId //false
    )

    saveGuestCart(updatedItems)
}

//hàm theo dõi thay đổi giỏ hàng
export function subscribeGuestCart(notify: () => void) {
    const handleStorage = (event: StorageEvent) => {
        if (event.key === GUEST_CART_KEY || event.key === null) {
            notify()
        }
    }

    window.addEventListener(GUEST_CART_EVENT, notify) //dùng để đồng bộ component cùng tab

    window.addEventListener("storage", handleStorage) //dùng để đồng bộ thay đổi từ tab khác cùng nguồn

    //ví dụ tab A thêm khóa học thì tab B có thể nhận sự kiện và cập nhật lại danh sách
    return () => {
        window.removeEventListener(GUEST_CART_EVENT, notify);
        window.removeEventListener("storage", handleStorage);
    }
}

//hàm lấy snapshot
export function getGuestCartSnapshot(): string {
    try {
        return window.localStorage.getItem(GUEST_CART_KEY) ?? "[]";
    }
    catch {
        return "";
    }
}

export function claimGuestItems(userId: string) {
    const items = readStoredItems();
    if (items.some(item => !item.syncUserId)) {
        saveGuestCart(items.map(item => item.syncUserId ? item : { ...item, syncUserId: userId }));
    }
    return readStoredItems().filter(item => item.syncUserId === userId);
}
//xóa item sau khi đồng bộ ở provider CartSync
//đúng 3 điều kiện thì xóa: đúng userId, đúng courseId, đúng addedAt
export function removeSyncedGuestItems(sent: GuestCartItem[], userId: string) {
    const synced = new Set(sent.map(item => `${item.courseId}:${item.addedAt}`));
    const remaining = readStoredItems().filter(item => {
        //thuộc tài khoản khác
        if (item.syncUserId !== userId) {
            return true;
        }
        //không thuộc danh sách vừa gửi
        if (!synced.has(`${item.courseId}:${item.addedAt}`)) {
            return true;
        }
        return false;
    }
    );
    saveGuestCart(remaining);
}
