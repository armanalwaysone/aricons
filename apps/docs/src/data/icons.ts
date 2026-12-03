export type IconItem = {
  name: string;
  category: string;
  tags: string[];
  styles: string[];
};

export const icons: IconItem[] = [
  {
    name: "shop",
    category: "Ecommerce",
    tags: [
      "shop",
      "store",
      "ecommerce",
      "shopping",
      "market",
      "business",
      "bag"
    ],
    styles: ["regular", "thin", "bold"]
  }
];

export const iconLimit = 50;