import MLAnalytics from '../models/MLAnalytics.js';

/**
 * Machine Learning Service for Route Optimization
 * Optimizes delivery routes using graph algorithms
 */
class RouteOptimizer {
  /**
   * Optimize route for a booking
   */
  static async optimizeRoute(booking, stops = []) {
    try {
      const originalRoute = {
        pickup: booking.pickupLocation,
        dropoff: booking.dropoffLocation,
        stops: stops,
      };

      // Calculate original distance
      const originalDistance = this.calculateDistance(
        booking.pickupLocation,
        booking.dropoffLocation,
        stops
      );

      // Optimize using nearest neighbor algorithm
      const optimizedStops = this.nearestNeighborOptimization([
        booking.pickupLocation,
        ...stops,
        booking.dropoffLocation,
      ]);

      const optimizedDistance = this.calculateDistance(
        optimizedStops[0],
        optimizedStops[optimizedStops.length - 1],
        optimizedStops.slice(1, -1)
      );

      // Calculate metrics
      const distanceSaved = originalDistance - optimizedDistance;
      const percentageImprovement = (distanceSaved / originalDistance) * 100;
      const timeSaved = this.estimateTimeSaved(distanceSaved);

      return {
        originalRoute: originalRoute,
        optimizedRoute: {
          path: optimizedStops,
          stops: optimizedStops.slice(1, -1),
        },
        metrics: {
          originalDistance: parseFloat(originalDistance.toFixed(2)),
          optimizedDistance: parseFloat(optimizedDistance.toFixed(2)),
          distanceSaved: parseFloat(distanceSaved.toFixed(2)),
          percentageImprovement: parseFloat(percentageImprovement.toFixed(2)),
          estimatedTimeSaved: timeSaved,
          fuelCostSaved: this.estimateFuelCost(distanceSaved),
          co2Reduced: this.estimateCO2Reduction(distanceSaved),
        },
        efficiency: this.calculateEfficiency(optimizedDistance, originalDistance),
        recommendation: this.getRouteRecommendation(percentageImprovement),
      };
    } catch (err) {
      console.error('Route optimization error:', err);
      return this.getDefaultRoute(booking);
    }
  }

  /**
   * Nearest neighbor algorithm for TSP (Traveling Salesman Problem)
   * Greedy approach that works well for small problems
   */
  static nearestNeighborOptimization(locations) {
    if (locations.length <= 2) return locations;

    const visited = [locations[0]];
    const unvisited = [...locations.slice(1)];

    while (unvisited.length > 0) {
      const lastLocation = visited[visited.length - 1];
      
      // Find nearest unvisited location
      let nearestIndex = 0;
      let minDistance = this.getDistanceBetween(lastLocation, unvisited[0]);

      for (let i = 1; i < unvisited.length; i++) {
        const distance = this.getDistanceBetween(lastLocation, unvisited[i]);
        if (distance < minDistance) {
          minDistance = distance;
          nearestIndex = i;
        }
      }

      visited.push(unvisited[nearestIndex]);
      unvisited.splice(nearestIndex, 1);
    }

    return visited;
  }

  /**
   * 2-opt improvement algorithm for further optimization
   */
  static twoOptImprovement(route) {
    let improved = true;
    let currentRoute = [...route];

    while (improved) {
      improved = false;

      for (let i = 1; i < currentRoute.length - 2; i++) {
        for (let k = i + 1; k < currentRoute.length - 1; k++) {
          const currentDistance = this.getDistanceBetween(
            currentRoute[i - 1],
            currentRoute[i]
          ) + this.getDistanceBetween(currentRoute[k], currentRoute[k + 1]);

          const newDistance = this.getDistanceBetween(
            currentRoute[i - 1],
            currentRoute[k]
          ) + this.getDistanceBetween(currentRoute[i], currentRoute[k + 1]);

          if (newDistance < currentDistance) {
            // Reverse the section between i and k
            const newRoute = [
              ...currentRoute.slice(0, i),
              ...currentRoute.slice(i, k + 1).reverse(),
              ...currentRoute.slice(k + 1),
            ];
            currentRoute = newRoute;
            improved = true;
          }
        }
      }
    }

    return currentRoute;
  }

  /**
   * Calculate total distance of a route
   */
  static calculateDistance(start, end, stops = []) {
    let totalDistance = 0;
    let currentLocation = start;

    // Visit all stops
    for (const stop of stops) {
      totalDistance += this.getDistanceBetween(currentLocation, stop);
      currentLocation = stop;
    }

    // Go to final destination
    totalDistance += this.getDistanceBetween(currentLocation, end);

    return totalDistance;
  }

  /**
   * Calculate distance between two locations (simulated with hash)
   * In production, use actual GPS/Maps API
   */
  static getDistanceBetween(location1, location2) {
    if (location1 === location2) return 0;

    // Simulate distance based on location strings
    const hash1 = this.hashCode(location1);
    const hash2 = this.hashCode(location2);
    
    // Convert hash difference to distance (km)
    const distance = Math.abs(hash1 - hash2) / 10000;
    
    return Math.max(1, distance); // Minimum 1 km
  }

  /**
   * Simple hash function for string
   */
  static hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Estimate time saved from distance saved
   * Assumes average speed of 40 km/h
   */
  static estimateTimeSaved(distanceSaved) {
    const averageSpeed = 40; // km/h
    const hoursPerKm = 1 / averageSpeed;
    const minutesSaved = distanceSaved * hoursPerKm * 60;
    
    if (minutesSaved < 1) return '< 1 minute';
    if (minutesSaved < 60) return `${Math.round(minutesSaved)} minutes`;
    
    const hours = Math.floor(minutesSaved / 60);
    const minutes = Math.round(minutesSaved % 60);
    return `${hours}h ${minutes}m`;
  }

  /**
   * Estimate fuel cost savings
   * Assumes ₹10 per km fuel cost
   */
  static estimateFuelCost(distanceSaved) {
    const costPerKm = 10;
    return `₹${Math.round(distanceSaved * costPerKm)}`;
  }

  /**
   * Estimate CO2 reduction
   * Assumes 0.2 kg CO2 per km
   */
  static estimateCO2Reduction(distanceSaved) {
    const co2PerKm = 0.2;
    return `${(distanceSaved * co2PerKm).toFixed(1)} kg`;
  }

  /**
   * Calculate route efficiency (0-100)
   */
  static calculateEfficiency(optimizedDistance, originalDistance) {
    if (originalDistance === 0) return 0;
    
    const efficiency = (1 - (optimizedDistance / originalDistance)) * 100;
    return Math.max(0, Math.min(100, efficiency));
  }

  /**
   * Get route recommendation
   */
  static getRouteRecommendation(improvementPercentage) {
    if (improvementPercentage > 20) {
      return 'Significant optimization possible - Use suggested route for maximum efficiency';
    }
    
    if (improvementPercentage > 10) {
      return 'Moderate optimization available - Consider using optimized route';
    }
    
    if (improvementPercentage > 5) {
      return 'Minor optimization available';
    }
    
    return 'Current route is already well-optimized';
  }

  /**
   * Get default route response
   */
  static getDefaultRoute(booking) {
    return {
      originalRoute: {
        pickup: booking.pickupLocation,
        dropoff: booking.dropoffLocation,
        stops: [],
      },
      optimizedRoute: {
        path: [booking.pickupLocation, booking.dropoffLocation],
        stops: [],
      },
      metrics: {
        originalDistance: 10,
        optimizedDistance: 10,
        distanceSaved: 0,
        percentageImprovement: 0,
        estimatedTimeSaved: '0 minutes',
        fuelCostSaved: '₹0',
        co2Reduced: '0 kg',
      },
      efficiency: 0,
      recommendation: 'Unable to optimize - using standard route',
    };
  }

  /**
   * Save route optimization analytics
   */
  static async saveOptimizationAnalytics(bookingId, optimization) {
    try {
      const now = new Date();
      
      const analytics = new MLAnalytics({
        date: now,
        hour: now.getHours(),
        dayOfWeek: now.getDay(),
        routeOptimization: {
          bookingId,
          originalDistance: optimization.metrics.originalDistance,
          optimizedDistance: optimization.metrics.optimizedDistance,
          estimatedTimeSaved: parseInt(optimization.metrics.estimatedTimeSaved),
          efficiency: optimization.efficiency,
        },
      });

      await analytics.save();
    } catch (err) {
      console.error('Error saving optimization analytics:', err);
    }
  }
}

export default RouteOptimizer;
