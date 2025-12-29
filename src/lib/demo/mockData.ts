/**
 * Mock data for the competitor selection demo pipeline
 * All data is fictional and used to demonstrate the X-Ray system
 */

export interface Product {
  asin: string;
  title: string;
  price: number;
  rating: number;
  reviews: number;
  category?: string;
}

/**
 * The reference product - what we're finding competitors for
 */
export const referenceProduct: Product = {
  asin: "B0XYZ123",
  title: "ProBrand Steel Bottle 32oz Insulated",
  price: 29.99,
  rating: 4.2,
  reviews: 1247,
  category: "Sports & Outdoors"
};

/**
 * Mock candidate products from "search results"
 * Includes a mix of:
 * - Good competitors (similar products)
 * - Products that fail filters (too cheap, low rating, few reviews)
 * - False positives (accessories, unrelated items)
 */
export const mockProducts: Product[] = [
  // Good competitors - should pass all filters
  {
    asin: "B0COMP01",
    title: "HydroFlask 32oz Wide Mouth Vacuum Insulated",
    price: 44.99,
    rating: 4.5,
    reviews: 8932
  },
  {
    asin: "B0COMP02",
    title: "Yeti Rambler 26oz Stainless Steel",
    price: 34.99,
    rating: 4.4,
    reviews: 5621
  },
  {
    asin: "B0COMP07",
    title: "Stanley Adventure Quencher 30oz",
    price: 35.00,
    rating: 4.3,
    reviews: 4102
  },
  {
    asin: "B0COMP08",
    title: "Contigo AutoSeal 32oz Water Bottle",
    price: 24.99,
    rating: 4.1,
    reviews: 3245
  },
  {
    asin: "B0COMP09",
    title: "Takeya Actives 32oz Insulated",
    price: 32.99,
    rating: 4.3,
    reviews: 2876
  },
  {
    asin: "B0COMP10",
    title: "CamelBak Chute Mag 32oz Vacuum",
    price: 28.00,
    rating: 4.2,
    reviews: 1892
  },
  {
    asin: "B0COMP11",
    title: "Klean Kanteen Classic 27oz",
    price: 26.95,
    rating: 4.4,
    reviews: 1654
  },
  {
    asin: "B0COMP12",
    title: "Thermos King 24oz Stainless",
    price: 22.99,
    rating: 4.0,
    reviews: 1432
  },

  // Products that will FAIL price filter (too cheap)
  {
    asin: "B0COMP03",
    title: "Generic Water Bottle 32oz",
    price: 8.99,
    rating: 3.2,
    reviews: 45
  },
  {
    asin: "B0COMP13",
    title: "Budget Plastic Water Bottle",
    price: 5.99,
    rating: 3.5,
    reviews: 234
  },

  // Products that will FAIL price filter (too expensive)
  {
    asin: "B0COMP04",
    title: "Premium Titanium Water Bottle 32oz",
    price: 89.00,
    rating: 4.8,
    reviews: 234
  },
  {
    asin: "B0COMP14",
    title: "Luxury Crystal Water Carafe",
    price: 149.99,
    rating: 4.7,
    reviews: 567
  },

  // Products that will FAIL rating filter
  {
    asin: "B0COMP15",
    title: "Basic Steel Bottle 32oz",
    price: 19.99,
    rating: 3.4,
    reviews: 892
  },
  {
    asin: "B0COMP16",
    title: "Economy Insulated Bottle",
    price: 15.99,
    rating: 3.1,
    reviews: 1234
  },

  // Products that will FAIL review count filter
  {
    asin: "B0COMP17",
    title: "New Brand Steel Bottle 32oz",
    price: 27.99,
    rating: 4.5,
    reviews: 23
  },
  {
    asin: "B0COMP18",
    title: "Startup Water Bottle Premium",
    price: 31.99,
    rating: 4.6,
    reviews: 67
  },

  // False positives - accessories (for LLM filter step)
  {
    asin: "B0COMP05",
    title: "Replacement Lid for HydroFlask Wide Mouth",
    price: 12.99,
    rating: 4.6,
    reviews: 3421
  },
  {
    asin: "B0COMP06",
    title: "Water Bottle Carrier Bag with Strap",
    price: 14.99,
    rating: 4.3,
    reviews: 2156
  },
  {
    asin: "B0COMP19",
    title: "Bottle Cleaning Brush Set 3-Pack",
    price: 9.99,
    rating: 4.4,
    reviews: 5678
  },
  {
    asin: "B0COMP20",
    title: "Insulated Bottle Sleeve Holder",
    price: 11.99,
    rating: 4.2,
    reviews: 1876
  },

  // More failed products for variety
  {
    asin: "B0COMP21",
    title: "Kids Water Bottle 12oz",
    price: 12.99,
    rating: 4.5,
    reviews: 4532
  },
  {
    asin: "B0COMP22",
    title: "Glass Water Bottle 24oz",
    price: 18.99,
    rating: 4.1,
    reviews: 876
  },
];

/**
 * Filter configuration for the demo
 */
export const filterConfig = {
  priceRange: {
    minMultiplier: 0.5,  // 50% of reference price
    maxMultiplier: 2.0,  // 200% of reference price
  },
  minRating: 3.8,
  minReviews: 100,
};

/**
 * Keywords that would be "generated" from the reference product
 */
export const generatedKeywords = [
  "stainless steel water bottle insulated",
  "vacuum insulated bottle 32oz",
  "insulated steel water bottle sports"
];
