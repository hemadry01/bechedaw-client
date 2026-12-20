import type { Listing } from "./types";

/**
 * Static design data for the listings pages.
 * TODO: replace with `getListings()` from "./api" once the backend
 * integration is implemented.
 */
export const STATIC_LISTINGS: Listing[] = [
  {
    id: "iphone-13",
    title: "iPhone 13",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=640&q=80",
    price: 55000,
    condition: "Used",
    location: "Khulna",
  },
  {
    id: "wooden-chair",
    title: "Wooden Chair",
    image:
      "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=640&q=80",
    price: 2000,
    condition: "Used",
    location: "Khulna",
  },
  {
    id: "dell-laptop",
    title: "Dell Laptop",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=640&q=80",
    price: 32000,
    condition: "Used",
    location: "Khulna",
  },
  {
    id: "backpack",
    title: "Backpack",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=640&q=80",
    price: 1500,
    condition: "Used",
    location: "Khulna",
  },
  {
    id: "cycle",
    title: "Cycle",
    image:
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=640&q=80",
    price: 8000,
    condition: "Used",
    location: "Khulna",
  },
];
