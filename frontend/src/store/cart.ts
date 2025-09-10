import { create } from "zustand";

export type CartItem = {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  restaurantId?: string;
  setRestaurant: (restaurantId: string) => void;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  remove: (dishId: string) => void;
  setQuantity: (dishId: string, qty: number) => void;
  clear: () => void;
};

export const useCart = create<CartState>((set, get) => ({
  items: [],
  restaurantId: undefined,
  setRestaurant: (restaurantId) => set({ restaurantId, items: restaurantId !== get().restaurantId ? [] : get().items }),
  add: (item, qty = 1) => {
    // Enforce one-restaurant-per-cart policy
    const currentRestaurantId = get().restaurantId;
    const itemRestaurantId = (item as any).restaurantId as string | undefined;
    if (itemRestaurantId && currentRestaurantId && currentRestaurantId !== itemRestaurantId) {
      // Reset cart for new restaurant
      set({ items: [], restaurantId: itemRestaurantId });
    } else if (itemRestaurantId && !currentRestaurantId) {
      set({ restaurantId: itemRestaurantId });
    }
    const items = get().items.slice();
    const idx = items.findIndex(i => i.dishId === item.dishId);
    if (idx >= 0) items[idx].quantity += qty; else items.push({ ...item, quantity: qty });
    set({ items });
  },
  remove: (dishId) => set({ items: get().items.filter(i => i.dishId !== dishId) }),
  setQuantity: (dishId, qty) => set({ items: get().items.map(i => i.dishId === dishId ? { ...i, quantity: qty } : i) }),
  clear: () => set({ items: [] }),
}));




