import DemandPredictor from './ml-demand-predictor.js';
import MLAnalytics from '../models/MLAnalytics.js';

/**
 * Machine Learning Service for Dynamic Surge Pricing
 * Calculates optimal pricing based on demand and supply
 */
class SurgePricingEngine {
  // Base fares for different vehicle types
  static BASE_FARES = {
    'pickup-truck': 50,
    '5-ton': 75,
    '10-ton': 150,
    'default': 100,
  };

  /**
   * Calculate surge price based on multiple factors
   */
  static async calculateSurgePrice(vehicleType, location, estimatedDistance = 10) {
    try {
      // Get demand prediction
      const demandPrediction = await DemandPredictor.predictDemand(location, vehicleType);
      
      // Get current supply
      const supplyFactor = await this.getSupplyFactor(location, vehicleType);
      
      // Get historical pricing for context
      const historicalPricing = await this.getHistoricalPricing(location, vehicleType);
      
      // Calculate base fare
      const baseFare = this.getBaseFare(vehicleType);
      
      // Calculate surge factor based on demand-supply ratio
      const surgeFactor = this.calculateSurgeFactor(
        demandPrediction.predictedDemand,
        supplyFactor,
        historicalPricing
      );
      
      // Calculate final price
      const surgeFare = this.calculateFinalPrice(baseFare, surgeFactor, estimatedDistance);
      
      // Calculate efficiency metrics
      const efficiency = this.calculateEfficiency(demandPrediction, surgeFactor);

      return {
        baseFare: baseFare,
        surgeFactor: parseFloat(surgeFactor.toFixed(2)),
        surgeFare: Math.round(surgeFare),
        estimatedPrice: Math.round(surgeFare),
        demandLevel: demandPrediction.predictedDemand,
        supplyLevel: supplyFactor * 100,
        confidence: demandPrediction.confidence,
        breakdown: {
          baseFare: baseFare,
          demandMultiplier: (demandPrediction.predictedDemand / 50).toFixed(2),
          supplyMultiplier: (1 / supplyFactor).toFixed(2),
          distanceComponent: Math.round(estimatedDistance * 5),
        },
        recommendation: this.getPricingRecommendation(surgeFactor, supplyFactor),
      };
    } catch (err) {
      console.error('Surge pricing calculation error:', err);
      return this.getDefaultPricing(vehicleType, estimatedDistance);
    }
  }

  /**
   * Get base fare for vehicle type
   */
  static getBaseFare(vehicleType) {
    return this.BASE_FARES[vehicleType] || this.BASE_FARES.default;
  }

  /**
   * Get supply factor (available drivers as percentage of demand)
   * 1.0 = perfect balance, < 1.0 = shortage, > 1.0 = surplus
   */
  static async getSupplyFactor(location, vehicleType) {
    try {
      // In a real implementation, this would query available drivers
      // For now, we simulate based on time of day
      const hour = new Date().getHours();
      
      // Peak hours (8-10am, 12-1pm, 5-7pm) have higher demand than supply
      if ([8, 9, 12, 17, 18].includes(hour)) {
        return 0.6; // 60% supply (40% shortage)
      }
      
      // Off-peak hours have more supply
      if ([2, 3, 4, 5].includes(hour)) {
        return 1.5; // 150% supply (surplus)
      }
      
      return 1.0; // Normal balance
    } catch (err) {
      return 1.0;
    }
  }

  /**
   * Get historical pricing data for context
   */
  static async getHistoricalPricing(location, vehicleType, daysBack = 7) {
    try {
      // Query recent pricing data
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysBack);

      // In production, fetch from database
      return {
        averagePrice: this.getBaseFare(vehicleType) * 1.1,
        maxPrice: this.getBaseFare(vehicleType) * 2.5,
        minPrice: this.getBaseFare(vehicleType) * 0.8,
        volatility: 0.3, // Price volatility metric
      };
    } catch (err) {
      return {
        averagePrice: this.getBaseFare(vehicleType),
        maxPrice: this.getBaseFare(vehicleType) * 2,
        minPrice: this.getBaseFare(vehicleType) * 0.7,
        volatility: 0.2,
      };
    }
  }

  /**
   * Calculate surge factor based on demand-supply ratio
   * Uses exponential smoothing for realistic pricing
   */
  static calculateSurgeFactor(demandLevel, supplyFactor, historicalPricing) {
    // Normalize demand (0-100) to factor (0.5-3.0)
    const demandFactor = 0.5 + (demandLevel / 100) * 2.5;
    
    // Supply factor affects pricing inversely
    // Low supply (< 1.0) increases price, high supply (> 1.0) decreases
    const supplyComponent = 1 / Math.max(0.3, supplyFactor);
    
    // Calculate base surge factor
    let surgeFactor = (demandFactor * supplyComponent) / 2;
    
    // Cap surge factor between 0.5x and 3x
    surgeFactor = Math.max(0.5, Math.min(3.0, surgeFactor));
    
    // Apply volatility smoothing
    const volatilityAdjustment = 1 + (historicalPricing.volatility * 0.1);
    surgeFactor *= volatilityAdjustment;
    
    return surgeFactor;
  }

  /**
   * Calculate final price with distance factor
   */
  static calculateFinalPrice(baseFare, surgeFactor, estimatedDistance) {
    // Distance component (5 per km)
    const distanceComponent = estimatedDistance * 5;
    
    // Final calculation
    const finalPrice = (baseFare + distanceComponent) * surgeFactor;
    
    return finalPrice;
  }

  /**
   * Calculate efficiency of pricing
   */
  static calculateEfficiency(demandPrediction, surgeFactor) {
    // Efficiency is how well surge pricing balances demand and supply
    const idealSurge = (demandPrediction.predictedDemand / 50);
    const deviation = Math.abs(surgeFactor - idealSurge);
    
    return Math.max(0, 100 - (deviation * 20));
  }

  /**
   * Get pricing recommendation
   */
  static getPricingRecommendation(surgeFactor, supplyFactor) {
    if (surgeFactor > 2.0) {
      return 'Very high demand - Consider acceptance rate improvements';
    }
    
    if (surgeFactor > 1.5) {
      return 'High surge - Good opportunity for drivers to maximize earnings';
    }
    
    if (surgeFactor > 1.0) {
      return 'Moderate surge - Normal pricing in effect';
    }
    
    if (supplyFactor > 1.3) {
      return 'Surplus supply - Competitive pricing recommended';
    }
    
    return 'Standard pricing - Balanced market conditions';
  }

  /**
   * Get default pricing
   */
  static getDefaultPricing(vehicleType, estimatedDistance) {
    const baseFare = this.getBaseFare(vehicleType);
    const distanceComponent = estimatedDistance * 5;
    const totalPrice = baseFare + distanceComponent;

    return {
      baseFare: baseFare,
      surgeFactor: 1.0,
      surgeFare: totalPrice,
      estimatedPrice: Math.round(totalPrice),
      demandLevel: 50,
      supplyLevel: 100,
      confidence: 40,
      breakdown: {
        baseFare: baseFare,
        demandMultiplier: '1.00',
        supplyMultiplier: '1.00',
        distanceComponent: distanceComponent,
      },
      recommendation: 'Unable to calculate - using standard pricing',
    };
  }

  /**
   * Save pricing analytics
   */
  static async savePricingAnalytics(location, vehicleType, pricing) {
    try {
      const now = new Date();
      
      const analytics = new MLAnalytics({
        date: now,
        hour: now.getHours(),
        dayOfWeek: now.getDay(),
        pricing: {
          location,
          vehicleType,
          baseFare: pricing.baseFare,
          surgeFare: pricing.surgeFare,
          surgeFactor: pricing.surgeFactor,
        },
      });

      await analytics.save();
    } catch (err) {
      console.error('Error saving pricing analytics:', err);
    }
  }
}

export default SurgePricingEngine;
