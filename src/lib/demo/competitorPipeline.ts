/**
 * Demo: Competitor Product Selection Pipeline
 *
 * This pipeline demonstrates the X-Ray SDK by finding the best competitor
 * product for a given reference product. All data is mocked.
 *
 * Steps:
 * 1. Keyword Generation - Extract search keywords from product
 * 2. Candidate Search - Find potential competitor products
 * 3. Apply Filters - Filter by price, rating, reviews
 * 4. Rank & Select - Score and select the best competitor
 */

import { XRaySession } from '@/lib/xray';
import {
  referenceProduct,
  mockProducts,
  generatedKeywords,
  filterConfig,
  Product
} from './mockData';

interface FilterResult {
  passed: boolean;
  detail: string;
}

interface ProductEvaluation {
  asin: string;
  title: string;
  metrics: {
    price: number;
    rating: number;
    reviews: number;
  };
  filterResults: {
    priceRange: FilterResult;
    minRating: FilterResult;
    minReviews: FilterResult;
  };
  qualified: boolean;
}

interface RankedProduct extends Product {
  rank: number;
  scoreBreakdown: {
    reviewCountScore: number;
    ratingScore: number;
    priceProximityScore: number;
  };
  totalScore: number;
}

/**
 * Run the competitor selection pipeline with X-Ray logging
 */
export async function runCompetitorPipeline(): Promise<string> {
  const session = new XRaySession({ name: "competitor_selection" });

  try {
    // Step 1: Keyword Generation (simulated LLM)
    const keywords = keywordGeneration(session);

    // Step 2: Candidate Search (simulated API)
    const candidates = candidateSearch(session, keywords[0]);

    // Step 3: Apply Filters
    const { qualified, evaluations } = applyFilters(session, candidates);

    // Step 4: Rank and Select
    rankAndSelect(session, qualified);

    // Complete the session
    session.finish();

    return session.getId();
  } catch (error) {
    session.fail(error instanceof Error ? error.message : 'Unknown error');
    throw error;
  }
}

/**
 * Step 1: Generate search keywords from product attributes
 * (Simulates an LLM call)
 */
function keywordGeneration(session: XRaySession): string[] {
  session.logStep({
    name: "keyword_generation",
    input: {
      product_title: referenceProduct.title,
      category: referenceProduct.category,
      price: referenceProduct.price
    },
    output: {
      keywords: generatedKeywords,
      model: "gpt-4-simulated",
      tokens_used: 150
    },
    reasoning: `Extracted key product attributes: material (stainless steel), capacity (32oz), feature (insulated). Generated ${generatedKeywords.length} search keyword variations focusing on product type and key differentiators.`,
    metadata: {
      confidence: 0.92,
      attributes_extracted: ["material", "capacity", "insulation", "category"]
    }
  });

  return generatedKeywords;
}

/**
 * Step 2: Search for candidate products
 * (Simulates a search API call)
 */
function candidateSearch(session: XRaySession, keyword: string): Product[] {
  // Simulate fetching top results
  const candidates = mockProducts;
  const totalResults = 2847; // Simulated total

  session.logStep({
    name: "candidate_search",
    input: {
      keyword: keyword,
      limit: 50,
      sort_by: "relevance"
    },
    output: {
      total_results: totalResults,
      candidates_fetched: candidates.length,
      candidates: candidates.map(p => ({
        asin: p.asin,
        title: p.title,
        price: p.price,
        rating: p.rating,
        reviews: p.reviews
      }))
    },
    reasoning: `Searched for "${keyword}" and retrieved ${candidates.length} candidates from ${totalResults.toLocaleString()} total matches. Results sorted by relevance score from search API.`,
    metadata: {
      search_latency_ms: 234,
      api_version: "v2"
    }
  });

  return candidates;
}

/**
 * Step 3: Apply filters to narrow down candidates
 */
function applyFilters(
  session: XRaySession,
  candidates: Product[]
): { qualified: Product[]; evaluations: ProductEvaluation[] } {
  const priceMin = referenceProduct.price * filterConfig.priceRange.minMultiplier;
  const priceMax = referenceProduct.price * filterConfig.priceRange.maxMultiplier;

  const evaluations: ProductEvaluation[] = candidates.map(product => {
    const priceInRange = product.price >= priceMin && product.price <= priceMax;
    const ratingOk = product.rating >= filterConfig.minRating;
    const reviewsOk = product.reviews >= filterConfig.minReviews;

    return {
      asin: product.asin,
      title: product.title,
      metrics: {
        price: product.price,
        rating: product.rating,
        reviews: product.reviews
      },
      filterResults: {
        priceRange: {
          passed: priceInRange,
          detail: priceInRange
            ? `$${product.price.toFixed(2)} is within $${priceMin.toFixed(2)}-$${priceMax.toFixed(2)}`
            : product.price < priceMin
              ? `$${product.price.toFixed(2)} is below minimum $${priceMin.toFixed(2)}`
              : `$${product.price.toFixed(2)} exceeds maximum $${priceMax.toFixed(2)}`
        },
        minRating: {
          passed: ratingOk,
          detail: ratingOk
            ? `${product.rating} >= ${filterConfig.minRating} threshold`
            : `${product.rating} < ${filterConfig.minRating} threshold`
        },
        minReviews: {
          passed: reviewsOk,
          detail: reviewsOk
            ? `${product.reviews.toLocaleString()} >= ${filterConfig.minReviews} minimum`
            : `${product.reviews.toLocaleString()} < ${filterConfig.minReviews} minimum`
        }
      },
      qualified: priceInRange && ratingOk && reviewsOk
    };
  });

  const qualified = candidates.filter((_, i) => evaluations[i].qualified);
  const failed = candidates.length - qualified.length;

  session.logStep({
    name: "apply_filters",
    input: {
      candidates_count: candidates.length,
      reference_product: {
        asin: referenceProduct.asin,
        title: referenceProduct.title,
        price: referenceProduct.price,
        rating: referenceProduct.rating,
        reviews: referenceProduct.reviews
      }
    },
    output: {
      total_evaluated: candidates.length,
      passed: qualified.length,
      failed: failed,
      qualified_products: qualified.map(p => ({
        asin: p.asin,
        title: p.title
      }))
    },
    reasoning: `Applied ${Object.keys(filterConfig).length} filters to ${candidates.length} candidates. Price range: $${priceMin.toFixed(2)}-$${priceMax.toFixed(2)} (0.5x-2x of reference). Rating threshold: ${filterConfig.minRating}+. Review minimum: ${filterConfig.minReviews}. Result: ${qualified.length} passed, ${failed} failed.`,
    metadata: {
      filters_applied: {
        price_range: {
          min: priceMin,
          max: priceMax,
          rule: `${filterConfig.priceRange.minMultiplier}x - ${filterConfig.priceRange.maxMultiplier}x of reference price`
        },
        min_rating: {
          value: filterConfig.minRating,
          rule: `Must be at least ${filterConfig.minRating} stars`
        },
        min_reviews: {
          value: filterConfig.minReviews,
          rule: `Must have at least ${filterConfig.minReviews} reviews`
        }
      },
      evaluations: evaluations
    }
  });

  return { qualified, evaluations };
}

/**
 * Step 4: Rank candidates and select the best one
 */
function rankAndSelect(session: XRaySession, candidates: Product[]): Product | null {
  if (candidates.length === 0) {
    session.logStep({
      name: "rank_and_select",
      input: { candidates_count: 0 },
      output: { selected_competitor: null },
      reasoning: "No candidates passed filters. Unable to select a competitor.",
      metadata: { error: "no_candidates" }
    });
    return null;
  }

  // Calculate scores for each candidate
  const maxReviews = Math.max(...candidates.map(p => p.reviews));
  const maxRating = Math.max(...candidates.map(p => p.rating));

  const rankedProducts: RankedProduct[] = candidates.map(product => {
    // Normalize scores to 0-1 range
    const reviewCountScore = product.reviews / maxReviews;
    const ratingScore = product.rating / maxRating;

    // Price proximity: closer to reference price = higher score
    const priceDiff = Math.abs(product.price - referenceProduct.price);
    const maxPriceDiff = referenceProduct.price; // Max reasonable diff
    const priceProximityScore = Math.max(0, 1 - (priceDiff / maxPriceDiff));

    // Weighted total score
    const totalScore = (
      reviewCountScore * 0.5 +    // 50% weight on reviews
      ratingScore * 0.3 +         // 30% weight on rating
      priceProximityScore * 0.2   // 20% weight on price proximity
    );

    return {
      ...product,
      rank: 0, // Will be assigned after sorting
      scoreBreakdown: {
        reviewCountScore: Math.round(reviewCountScore * 100) / 100,
        ratingScore: Math.round(ratingScore * 100) / 100,
        priceProximityScore: Math.round(priceProximityScore * 100) / 100
      },
      totalScore: Math.round(totalScore * 100) / 100
    };
  });

  // Sort by total score descending
  rankedProducts.sort((a, b) => b.totalScore - a.totalScore);

  // Assign ranks
  rankedProducts.forEach((product, index) => {
    product.rank = index + 1;
  });

  const winner = rankedProducts[0];

  session.logStep({
    name: "rank_and_select",
    input: {
      candidates_count: candidates.length,
      reference_product: {
        asin: referenceProduct.asin,
        title: referenceProduct.title,
        price: referenceProduct.price
      }
    },
    output: {
      selected_competitor: {
        asin: winner.asin,
        title: winner.title,
        price: winner.price,
        rating: winner.rating,
        reviews: winner.reviews
      }
    },
    reasoning: `Ranked ${candidates.length} candidates using weighted scoring: reviews (50%), rating (30%), price proximity (20%). Selected "${winner.title}" with score ${winner.totalScore.toFixed(2)} - highest review count (${winner.reviews.toLocaleString()}) with strong rating (${winner.rating}).`,
    metadata: {
      ranking_criteria: {
        primary: "review_count (50%)",
        secondary: "rating (30%)",
        tertiary: "price_proximity (20%)"
      },
      ranked_candidates: rankedProducts.slice(0, 5).map(p => ({
        rank: p.rank,
        asin: p.asin,
        title: p.title,
        metrics: {
          price: p.price,
          rating: p.rating,
          reviews: p.reviews
        },
        score_breakdown: p.scoreBreakdown,
        total_score: p.totalScore
      })),
      selection: {
        asin: winner.asin,
        title: winner.title,
        reason: `Highest overall score (${winner.totalScore.toFixed(2)}) - top review count (${winner.reviews.toLocaleString()}) with strong rating (${winner.rating})`
      }
    }
  });

  return winner;
}

export default runCompetitorPipeline;
