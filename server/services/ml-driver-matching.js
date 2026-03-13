import User from '../models/User.js';
import Booking from '../models/Booking.js';
import MLAnalytics from '../models/MLAnalytics.js';

/**
 * Machine Learning Service for Intelligent Driver Matching
 * Matches bookings to drivers based on multiple factors
 */
class DriverMatcher {
  /**
   * Find best matching drivers for a booking
   */
  static async findBestMatches(booking, options = {}) {
    try {
      const maxMatches = options.maxMatches || 5;

      // Get available drivers
      const availableDrivers = await this.getAvailableDrivers(
        booking.vehicleType,
        booking.pickupLocation
      );

      if (availableDrivers.length === 0) {
        return {
          matches: [],
          message: 'No drivers available',
          fallbackStrategy: 'Queue booking for next available driver',
        };
      }

      // Score each driver
      const scoredDrivers = await Promise.all(
        availableDrivers.map(driver =>
          this.scoreDriver(driver, booking)
        )
      );

      // Sort by score (highest first)
      const topMatches = scoredDrivers
        .sort((a, b) => b.score - a.score)
        .slice(0, maxMatches)
        .map(match => ({
          driverId: match.driver._id,
          name: match.driver.name,
          rating: match.driver.rating,
          totalRatings: match.driver.totalRatings,
          vehicleType: match.driver.vehicleType,
          score: parseFloat(match.score.toFixed(2)),
          factors: match.factors,
          matchingReason: this.getMatchingReason(match),
        }));

      return {
        matches: topMatches,
        bestMatch: topMatches[0],
        matchingAlgorithm: 'ML-based intelligent matching',
      };
    } catch (err) {
      console.error('Driver matching error:', err);
      return {
        matches: [],
        error: err.message,
      };
    }
  }

  /**
   * Get available drivers for vehicle type
   */
  static async getAvailableDrivers(vehicleType, pickupLocation) {
    try {
      return await User.find({
        role: 'driver',
        isAvailable: true,
        isActive: true,
        vehicleType: vehicleType,
      }).select('name email phone rating totalRatings vehicleType');
    } catch (err) {
      console.error('Error fetching available drivers:', err);
      return [];
    }
  }

  /**
   * Score a driver based on multiple ML factors
   */
  static async scoreDriver(driver, booking) {
    const factors = {};

    // 1. Rating factor (20% weight)
    factors.ratingScore = this.scoreRating(driver.rating, driver.totalRatings);
    
    // 2. Availability factor (15% weight)
    factors.availabilityScore = await this.scoreAvailability(driver._id);
    
    // 3. Vehicle match factor (20% weight)
    factors.vehicleMatchScore = this.scoreVehicleMatch(
      driver.vehicleType,
      booking.vehicleType
    );
    
    // 4. Acceptance rate factor (15% weight)
    factors.acceptanceRateScore = await this.scoreAcceptanceRate(driver._id);
    
    // 5. Location proximity factor (15% weight)
    factors.locationScore = this.scoreLocation(driver, booking.pickupLocation);
    
    // 6. Trip completion rate factor (15% weight)
    factors.completionRateScore = await this.scoreCompletionRate(driver._id);

    // Calculate weighted score
    const score =
      (factors.ratingScore * 0.20) +
      (factors.availabilityScore * 0.15) +
      (factors.vehicleMatchScore * 0.20) +
      (factors.acceptanceRateScore * 0.15) +
      (factors.locationScore * 0.15) +
      (factors.completionRateScore * 0.15);

    return {
      driver,
      score: Math.min(100, Math.max(0, score)),
      factors,
    };
  }

  /**
   * Score driver based on rating
   * Perfect match = 100, no rating = 60
   */
  static scoreRating(rating, totalRatings) {
    if (totalRatings === 0) return 60; // No rating yet
    
    const weight = Math.min(totalRatings / 100, 1); // More ratings = more weight
    const normalizedRating = (rating / 5) * 100;
    
    // Blend between no-rating score (60) and actual rating
    return 60 + (normalizedRating - 60) * weight;
  }

  /**
   * Score driver availability (recent activity)
   */
  static async scoreAvailability(driverId) {
    try {
      const recentBookings = await Booking.find({
        driverId: driverId,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }).limit(10);

      // More recent activity = higher availability
      if (recentBookings.length === 0) return 70;
      if (recentBookings.length < 3) return 80;
      return 95;
    } catch (err) {
      return 75;
    }
  }

  /**
   * Score vehicle type match
   */
  static scoreVehicleMatch(driverVehicleType, requiredVehicleType) {
    // Exact match
    if (driverVehicleType === requiredVehicleType) return 100;
    
    // Compatible vehicles
    const compatibilityMap = {
      '10-ton': ['10-ton', '5-ton', 'pickup'],
      '5-ton': ['5-ton', 'pickup'],
      'pickup': ['pickup'],
    };

    const compatible = compatibilityMap[requiredVehicleType] || [];
    if (compatible.includes(driverVehicleType)) return 80;
    
    return 50; // Partial match
  }

  /**
   * Score driver's acceptance rate
   */
  static async scoreAcceptanceRate(driverId) {
    try {
      const totalBookings = await Booking.countDocuments({
        $or: [
          { driverId: driverId },
          { status: { $in: ['pending', 'accepted'] } },
        ],
      });

      const acceptedBookings = await Booking.countDocuments({
        driverId: driverId,
        status: 'accepted',
      });

      if (totalBookings === 0) return 75;
      
      const acceptanceRate = (acceptedBookings / totalBookings) * 100;
      return Math.min(100, acceptanceRate);
    } catch (err) {
      return 75;
    }
  }

  /**
   * Score location proximity (simulated)
   */
  static scoreLocation(driver, pickupLocation) {
    // In real implementation, use GPS and distance calculation
    // For now, use string similarity
    const similarity = this.stringSimilarity(
      driver.email?.split('@')[0] || '',
      pickupLocation.toLowerCase()
    );
    
    // Base score 70 + 30 based on location relevance
    return 70 + (similarity * 30);
  }

  /**
   * Score trip completion rate
   */
  static async scoreCompletionRate(driverId) {
    try {
      const completedBookings = await Booking.countDocuments({
        driverId: driverId,
        status: 'completed',
      });

      const totalBookings = await Booking.countDocuments({
        driverId: driverId,
      });

      if (totalBookings === 0) return 70;
      
      const completionRate = (completedBookings / totalBookings) * 100;
      return Math.min(100, completionRate);
    } catch (err) {
      return 70;
    }
  }

  /**
   * Simple string similarity algorithm (Levenshtein-based)
   */
  static stringSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
  static levenshteinDistance(s1, s2) {
    const costs = [];
    
    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) {
          costs[j] = j;
        } else if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[s2.length] = lastValue;
    }
    
    return costs[s2.length];
  }

  /**
   * Get matching reason for a driver
   */
  static getMatchingReason(match) {
    const factors = match.factors;
    const reasons = [];

    if (factors.ratingScore > 85) {
      reasons.push('Highly rated driver');
    }
    
    if (factors.vehicleMatchScore === 100) {
      reasons.push('Perfect vehicle match');
    }
    
    if (factors.acceptanceRateScore > 90) {
      reasons.push('Excellent acceptance rate');
    }
    
    if (factors.completionRateScore > 95) {
      reasons.push('Outstanding completion rate');
    }
    
    if (factors.availabilityScore > 90) {
      reasons.push('Recently active');
    }

    return reasons.length > 0 
      ? reasons.join(', ') 
      : 'Good overall match';
  }

  /**
   * Save matching analytics
   */
  static async saveMatchingAnalytics(bookingId, topMatches) {
    try {
      const now = new Date();
      
      const analytics = new MLAnalytics({
        date: now,
        hour: now.getHours(),
        dayOfWeek: now.getDay(),
        driverMatching: {
          bookingId,
          topMatches: topMatches.map(match => ({
            driverId: match.driverId,
            score: match.score,
            distance: 0, // Would calculate real distance
            eta: 15, // Would calculate real ETA
            availability: true,
          })),
        },
      });

      await analytics.save();
    } catch (err) {
      console.error('Error saving matching analytics:', err);
    }
  }
}

export default DriverMatcher;
