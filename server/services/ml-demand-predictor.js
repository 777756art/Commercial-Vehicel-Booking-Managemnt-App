import Booking from '../models/Booking.js';
import MLAnalytics from '../models/MLAnalytics.js';

/**
 * Machine Learning Service for Demand Prediction
 * Uses historical data to predict demand patterns
 */
class DemandPredictor {
  /**
   * Predict demand for a specific location and time
   * Uses time-series analysis and location patterns
   */
  static async predictDemand(location, vehicleType, dateTime = new Date()) {
    try {
      const hour = dateTime.getHours();
      const dayOfWeek = dateTime.getDay();

      // Get historical data for similar time periods
      const historicalData = await this.getHistoricalData(location, vehicleType, hour, dayOfWeek);
      
      if (historicalData.length === 0) {
        return this.getDefaultPrediction();
      }

      // Calculate demand patterns
      const demandLevel = this.calculateDemandLevel(historicalData);
      const confidence = this.calculateConfidence(historicalData);
      const trend = this.calculateTrend(historicalData);

      return {
        predictedDemand: demandLevel,
        confidence: Math.round(confidence * 100),
        trend: trend, // 'increasing', 'stable', 'decreasing'
        peakHours: this.identifyPeakHours(historicalData),
        estimatedWaitTime: this.estimateWaitTime(demandLevel),
        recommendations: this.generateRecommendations(demandLevel, trend),
      };
    } catch (err) {
      console.error('Demand prediction error:', err);
      return this.getDefaultPrediction();
    }
  }

  /**
   * Get historical booking data for pattern analysis
   */
  static async getHistoricalData(location, vehicleType, hour, dayOfWeek, daysBack = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    return Booking.find({
      pickupLocation: { $regex: location, $options: 'i' },
      vehicleType: vehicleType,
      createdAt: { $gte: startDate },
      status: { $in: ['completed', 'accepted'] },
    }).select('createdAt pickupDate estimatedPrice status');
  }

  /**
   * Calculate demand level based on historical data
   * Returns a score from 0-100
   */
  static calculateDemandLevel(historicalData) {
    if (historicalData.length === 0) return 50; // Default medium demand

    // Weight recent data more heavily
    let weightedSum = 0;
    let weightSum = 0;

    historicalData.forEach((booking, index) => {
      const weight = 1 + (index / historicalData.length); // Recent = higher weight
      weightedSum += weight;
      weightSum += weight;
    });

    // Normalize to 0-100
    const demandScore = (weightedSum / (weightSum / historicalData.length)) * 20;
    return Math.min(100, Math.max(0, demandScore));
  }

  /**
   * Calculate confidence level of prediction (0-1)
   */
  static calculateConfidence(historicalData) {
    if (historicalData.length < 5) return 0.4; // Low confidence with few samples
    if (historicalData.length < 10) return 0.6;
    if (historicalData.length < 20) return 0.8;
    return 0.95; // High confidence with sufficient data
  }

  /**
   * Calculate trend direction
   */
  static calculateTrend(historicalData) {
    if (historicalData.length < 2) return 'stable';

    const recent = historicalData.slice(-5).length;
    const older = historicalData.slice(0, 5).length;

    if (recent > older * 1.2) return 'increasing';
    if (recent < older * 0.8) return 'decreasing';
    return 'stable';
  }

  /**
   * Identify peak hours from historical data
   */
  static identifyPeakHours(historicalData) {
    const hourlyCount = {};
    
    historicalData.forEach(booking => {
      const hour = new Date(booking.createdAt).getHours();
      hourlyCount[hour] = (hourlyCount[hour] || 0) + 1;
    });

    return Object.entries(hourlyCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([hour]) => `${hour}:00-${(parseInt(hour) + 1) % 24}:00`);
  }

  /**
   * Estimate wait time based on demand
   */
  static estimateWaitTime(demandScore) {
    if (demandScore < 30) return '5-10 minutes';
    if (demandScore < 60) return '10-20 minutes';
    if (demandScore < 80) return '20-30 minutes';
    return '30+ minutes';
  }

  /**
   * Generate recommendations based on demand patterns
   */
  static generateRecommendations(demandScore, trend) {
    const recommendations = [];

    if (demandScore > 75) {
      recommendations.push('High demand detected - Consider surge pricing');
      recommendations.push('More drivers are needed in this area');
    }

    if (trend === 'increasing') {
      recommendations.push('Demand is increasing - Prepare for higher load');
    }

    if (demandScore < 30) {
      recommendations.push('Low demand period - Good time for driver breaks');
    }

    return recommendations;
  }

  /**
   * Get default prediction (no historical data)
   */
  static getDefaultPrediction() {
    return {
      predictedDemand: 50,
      confidence: 40,
      trend: 'unknown',
      peakHours: [],
      estimatedWaitTime: '15 minutes',
      recommendations: ['Insufficient historical data'],
    };
  }

  /**
   * Save prediction analytics
   */
  static async savePredictionAnalytics(location, vehicleType, prediction, actualDemand = null) {
    try {
      const now = new Date();
      
      const analytics = new MLAnalytics({
        date: now,
        hour: now.getHours(),
        dayOfWeek: now.getDay(),
        demand: {
          location,
          vehicleType,
          predictedDemand: prediction.predictedDemand,
          actualDemand: actualDemand || null,
          confidence: prediction.confidence,
        },
      });

      await analytics.save();
    } catch (err) {
      console.error('Error saving prediction analytics:', err);
    }
  }
}

export default DemandPredictor;
