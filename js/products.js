/*
  EDIT YOUR PRODUCTS IN THIS FILE.

  Copy one product object, paste it into the list, then change its values.
  Keep each id unique. Prices are numbers in Philippine pesos (no ₱ sign).
  For a product photo, paste an image URL into image, or use a local path
  such as "images/my-product.jpg".
*/
window.PRODUCTS = [
  {
    id: 1, // Unique number for this product
    name: "Full HD USB Webcam",
    category: "Webcams", // Shown on the product card
    price: 1299,
    oldPrice: 1699, // Previous price, shown crossed out
    rating: 4.9,
    reviews: 128,
    sold: 840,
    badge: "BEST SELLER", // Small label on the product photo
    image:
      "https://images.unsplash.com/photo-1762681290673-ba1ad4ea0875?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 2,
    name: "4K Webcam with Autofocus",
    category: "Webcams",
    price: 389,
    oldPrice: 499,
    rating: 4.8,
    reviews: 76,
    sold: 520,
    badge: "LITTLE FAVORITE",
    image:
      "https://images.unsplash.com/photo-1673679516875-ed7567de8186?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 3,
    name: "Wide Angle Conference Webcam",
    category: "Webcams",
    price: 549,
    oldPrice: 699,
    rating: 4.9,
    reviews: 203,
    sold: 1100,
    badge: "SKIN LOVE",
    image:
      "https://images.unsplash.com/photo-1764664035187-e89b27d54c7b?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 4,
    name: "Compact HD Webcam with Privacy Cover",
    category: "Webcams",
    price: 459,
    oldPrice: 599,
    rating: 4.7,
    reviews: 92,
    sold: 610,
    badge: "EASY EVERYDAY",
    image:
      "https://images.unsplash.com/photo-1748667955709-d2f4ed0f06d4?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 5,
    name: "Mirrorless Camera for Streaming",
    category: "Cameras",
    price: 3299,
    oldPrice: 3899,
    rating: 4.8,
    reviews: 64,
    sold: 310,
    badge: "MAKING MEMORIES",
    image:
      "https://images.unsplash.com/photo-1774712029942-285e1559409b?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 6,
    name: "1080p Webcam for Online Classes",
    category: "Webcams",
    price: 420,
    oldPrice: 520,
    rating: 4.9,
    reviews: 155,
    sold: 940,
    badge: "SMALL BATCH",
    image:
      "https://images.unsplash.com/photo-1557701491-7bdb1098123d?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 7,
    name: "PTZ Conference Camera",
    category: "Cameras",
    price: 1190,
    oldPrice: 1490,
    rating: 4.8,
    reviews: 48,
    sold: 280,
    badge: "WARM & COZY",
    image:
      "https://images.unsplash.com/photo-1764162051479-234a045fcb16?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 8,
    name: "4K Action Camera",
    category: "Cameras",
    price: 299,
    oldPrice: 399,
    rating: 4.7,
    reviews: 311,
    sold: 1700,
    badge: "CULT FAVORITE",
    image:
      "https://images.unsplash.com/photo-1692188491955-8b5e09e82178?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 9,
    name: "Vlogging Digital Camera",
    category: "Cameras",
    price: 1590,
    oldPrice: 1990,
    rating: 4.8,
    reviews: 105,
    sold: 730,
    badge: "MADE TO MOVE",
    image:
      "https://images.unsplash.com/photo-1768797767742-353a378404b8?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 10,
    name: "USB Streaming Camera",
    category: "Cameras",
    price: 350,
    oldPrice: 420,
    rating: 4.9,
    reviews: 83,
    sold: 490,
    badge: "PANTRY JOY",
    image:
      "https://images.unsplash.com/photo-1650654561494-50e4bd25452a?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 11,
    name: "Webcam with Built-in Ring Light",
    category: "Webcams",
    price: 990,
    oldPrice: 1290,
    rating: 4.6,
    reviews: 57,
    sold: 390,
    badge: "GOOD VIBRATIONS",
    image:
      "https://images.unsplash.com/photo-1614030126586-1fe39b6a9c56?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 12,
    name: "Autofocus Webcam for Live Streaming",
    category: "Webcams",
    price: 680,
    oldPrice: 850,
    rating: 4.9,
    reviews: 119,
    sold: 660,
    badge: "GIFTABLE",
    image:
      "https://images.unsplash.com/photo-1757845366142-e5929f71c7bb?auto=format&fit=crop&w=700&q=82",
  },
];

// Known-good camera photos used automatically if a product photo fails to load.
window.CAMERA_IMAGE_FALLBACKS = [
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=82",
  "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=700&q=82",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=700&q=82",
  "https://images.unsplash.com/photo-1502982720700-bfff97f2ecac?auto=format&fit=crop&w=700&q=82",
];
