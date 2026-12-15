/* Fallback catalog for the front end. The database catalog takes priority when available.
   Edit product details and stock in MySQL; commerce.sql inserts the starter products. */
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
      "https://images.unsplash.com/photo-1626581806599-d12b0bbd4225?auto=format&fit=crop&w=700&q=82",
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
    badge: "WIDE ANGLE",
    image:
      "https://images.unsplash.com/photo-1763905180930-892ee8d37ea6?auto=format&fit=crop&w=700&q=82",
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
    badge: "PRIVACY COVER",
    image:
      "https://images.unsplash.com/photo-1715869618915-a7bf6608d4c3?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 5,
    name: "4K Webcam with Auto Framing",
    category: "Webcams",
    price: 3299,
    oldPrice: 3899,
    rating: 4.8,
    reviews: 64,
    sold: 310,
    badge: "PRO STREAMING",
    image:
      "https://images.unsplash.com/photo-1650017067760-f115df08b271?auto=format&fit=crop&w=700&q=82",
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
    badge: "CLASSROOM PICK",
    image:
      "https://images.unsplash.com/photo-1724343025504-3afb6d67566b?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 7,
    name: "PTZ Conference Webcam with Remote",
    category: "Webcams",
    price: 1190,
    oldPrice: 1490,
    rating: 4.8,
    reviews: 48,
    sold: 280,
    badge: "CONFERENCE READY",
    image:
      "https://images.unsplash.com/photo-1650017069174-341a368606a0?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 8,
    name: "4K HDR Webcam",
    category: "Webcams",
    price: 299,
    oldPrice: 399,
    rating: 4.7,
    reviews: 311,
    sold: 1700,
    badge: "SHARP 4K",
    image:
      "https://images.unsplash.com/photo-1650017069118-2ebf45880fbf?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 9,
    name: "Webcam with Adjustable Tripod",
    category: "Webcams",
    price: 1590,
    oldPrice: 1990,
    rating: 4.8,
    reviews: 105,
    sold: 730,
    badge: "TRIPOD INCLUDED",
    image:
      "https://images.unsplash.com/photo-1694660857079-4f78ab126a59?auto=format&fit=crop&w=700&q=82",
  },
  {
    id: 10,
    name: "Logitech StreamCam Webcam",
    category: "Webcams",
    price: 350,
    oldPrice: 420,
    rating: 4.9,
    reviews: 83,
    sold: 490,
    badge: "SMOOTH STREAMING",
    image:
      "https://images.unsplash.com/photo-1658266907957-fd3015db6f0c?auto=format&fit=crop&w=700&q=82",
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
    badge: "STREAMER FAVORITE",
    image:
      "https://images.unsplash.com/photo-1764664035187-e89b27d54c7b?auto=format&fit=crop&w=700&q=82",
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
    badge: "EASY SETUP",
    image:
      "https://images.unsplash.com/photo-1673679516875-ed7567de8186?auto=format&fit=crop&w=700&q=82",
  },
];

// Webcam photos used automatically if a product photo fails to load.
window.CAMERA_IMAGE_FALLBACKS = [
  "https://images.unsplash.com/photo-1762681290673-ba1ad4ea0875?auto=format&fit=crop&w=700&q=82",
  "https://images.unsplash.com/photo-1626581806599-d12b0bbd4225?auto=format&fit=crop&w=700&q=82",
  "https://images.unsplash.com/photo-1715869618915-a7bf6608d4c3?auto=format&fit=crop&w=700&q=82",
  "https://images.unsplash.com/photo-1650017067760-f115df08b271?auto=format&fit=crop&w=700&q=82",
];

const catalogUrl = new URL("../../backend/catalog/list.php", document.currentScript.src);
window.PRODUCTS_READY = fetch(catalogUrl, { cache: "no-store" })
  .then((response) => (response.ok ? response.json() : null))
  .then((data) => {
    if (Array.isArray(data?.products)) {
      window.PRODUCTS = data.products;
    }
    return window.PRODUCTS;
  })
  .catch(() => window.PRODUCTS);
