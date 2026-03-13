import { Product, Category } from "@workspace/api-client-react";

export const STATIC_CATEGORIES: Category[] = [
  { id: 1, name: "Mobiles", slug: "mobiles", icon: "Smartphone" },
  { id: 2, name: "Fashion", slug: "fashion", icon: "Shirt" },
  { id: 3, name: "Electronics", slug: "electronics", icon: "Laptop" },
  { id: 4, name: "Home", slug: "home", icon: "Home" },
  { id: 5, name: "Travel", slug: "travel", icon: "Plane" },
  { id: 6, name: "Appliances", slug: "appliances", icon: "Tv" },
  { id: 7, name: "Toys", slug: "toys", icon: "Gamepad2" },
];

export const STATIC_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "SAMSUNG Galaxy S23 Ultra 5G (Green, 256 GB)",
    brand: "SAMSUNG",
    description: "The ultimate smartphone experience with a 200MP camera and Snapdragon 8 Gen 2.",
    price: 89999,
    originalPrice: 124999,
    discount: 28,
    rating: 4.8,
    reviewCount: 15423,
    stock: 50,
    category: "Mobiles",
    categoryId: 1,
    images: [
      "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&q=80",
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&q=80"
    ],
    highlights: ["8 GB RAM | 256 GB ROM", "17.27 cm (6.8 inch) Quad HD+ Display", "200MP + 10MP + 12MP + 12MP | 12MP Front Camera", "5000 mAh Lithium Ion Battery"],
    specifications: { "Processor": "Snapdragon 8 Gen 2", "Display": "Dynamic AMOLED 2X" }
  },
  {
    id: 2,
    name: "APPLE iPhone 15 (Blue, 128 GB)",
    brand: "APPLE",
    description: "Dynamic Island bubbles up alerts and Live Activities. 48MP Main camera.",
    price: 66999,
    originalPrice: 79900,
    discount: 16,
    rating: 4.7,
    reviewCount: 23104,
    stock: 120,
    category: "Mobiles",
    categoryId: 1,
    images: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80"
    ],
    highlights: ["128 GB ROM", "15.49 cm (6.1 inch) Super Retina XDR Display", "48MP + 12MP | 12MP Front Camera", "A16 Bionic Chip"]
  },
  {
    id: 3,
    name: "SONY WH-1000XM5 Active Noise Cancelling Headphones",
    brand: "SONY",
    description: "Industry leading noise cancellation with Auto NC Optimizer.",
    price: 24990,
    originalPrice: 34990,
    discount: 28,
    rating: 4.6,
    reviewCount: 8432,
    stock: 35,
    category: "Electronics",
    categoryId: 3,
    images: [
      "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80"
    ],
    highlights: ["With Mic:Yes", "Bluetooth version: 5.2", "Wireless range: 10 m", "Battery life: 30 hrs"]
  },
  {
    id: 4,
    name: "PUMA Men Solid Polo Neck Cotton Blend Grey T-Shirt",
    brand: "PUMA",
    description: "Classic fit polo t-shirt perfect for casual outings.",
    price: 899,
    originalPrice: 1999,
    discount: 55,
    rating: 4.1,
    reviewCount: 4321,
    stock: 200,
    category: "Fashion",
    categoryId: 2,
    images: [
      "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&q=80"
    ],
    highlights: ["Fit: Regular", "Fabric: Cotton Blend", "Polo Neck", "Half Sleeve"]
  },
  {
    id: 5,
    name: "ASUS Vivobook 15 Core i5 12th Gen Thin and Light Laptop",
    brand: "ASUS",
    description: "Powerful performance with Intel Core i5 and 16GB RAM.",
    price: 49990,
    originalPrice: 74990,
    discount: 33,
    rating: 4.3,
    reviewCount: 1205,
    stock: 15,
    category: "Electronics",
    categoryId: 3,
    images: [
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80"
    ],
    highlights: ["Intel Core i5 Processor", "16 GB DDR4 RAM", "512 GB SSD", "Windows 11 Home"]
  },
  {
    id: 6,
    name: "NIKE Revolution 6 Running Shoes For Men",
    brand: "NIKE",
    description: "Comfortable and durable running shoes for everyday training.",
    price: 2495,
    originalPrice: 3695,
    discount: 32,
    rating: 4.4,
    reviewCount: 9540,
    stock: 80,
    category: "Fashion",
    categoryId: 2,
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"
    ],
    highlights: ["Ideal For: Men", "Occasion: Sports", "Color: Red/Black", "Outer Material: Mesh"]
  }
];
