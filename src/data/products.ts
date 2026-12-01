export type Category = "Grain" | "Seed" | "Pulse"

export type Product = {
  id: number
  name: string
  description: string
  image: string
  price: number
  unit: string
  category: Category
}

export const sampleProducts: Product[] = [
  {
    id: 1,
    name: "Premium Basmati Rice",
    description:
      "Long-grain basmati rice, aromatic and perfect for special occasions.",
    image: "/image/basmati.jpg",
    price: 1200,
    unit: "50kg bag",
    category: "Grain",
  },
  {
    id: 2,
    name: "Wheat Grains",
    description: "High-quality wheat grains suitable for chapati and baking.",
    image: "/image/Wheat.jpg",
    price: 850,
    unit: "50kg bag",
    category: "Grain",
  },
  {
    id: 3,
    name: "Yellow Mustard Seeds",
    description: "Pure yellow mustard seeds, ideal for pickles and tempering.",
    image: "/image/offer3.jpg",
    price: 450,
    unit: "25kg bag",
    category: "Seed",
  },
  {
    id: 4,
    name: "Soybean",
    description: "Protein-rich soybeans for all your healthy meal needs.",
    image: "/image/soyabeen.jpg",
    price: 600,
    unit: "40kg bag",
    category: "Pulse",
  },
  {
    id: 5,
    name: "Black Blob",
    description:
      "High-quality black sesame seeds rich in flavor and nutrition.",
    image: "/image/tal.jpg",
    price: 700,
    unit: "10kg bag",
    category: "Seed",
  },
]
