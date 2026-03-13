import mongoose from 'mongoose';

const mlAnalyticsSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      index: true,
    },
    hour: Number,
    dayOfWeek: Number,
    demand: {
      location: String,
      vehicleType: String,
      predictedDemand: Number,
      actualDemand: Number,
      confidence: Number,
    },
    pricing: {
      location: String,
      vehicleType: String,
      baseFare: Number,
      surgeFare: Number,
      surgeFactor: Number,
    },
    driverMatching: {
      bookingId: mongoose.Schema.Types.ObjectId,
      topMatches: [
        {
          driverId: mongoose.Schema.Types.ObjectId,
          score: Number,
          distance: Number,
          eta: Number,
          availability: Boolean,
        },
      ],
    },
    routeOptimization: {
      bookingId: mongoose.Schema.Types.ObjectId,
      originalDistance: Number,
      optimizedDistance: Number,
      estimatedTimeSaved: Number,
      efficiency: Number,
    },
    performance: {
      demandAccuracy: Number,
      matchingAccuracy: Number,
      predictionAccuracy: Number,
    },
  },
  { timestamps: true }
);

mlAnalyticsSchema.index({ date: 1, hour: 1 });
mlAnalyticsSchema.index({ 'demand.location': 1 });
mlAnalyticsSchema.index({ 'pricing.location': 1 });

export default mongoose.model('MLAnalytics', mlAnalyticsSchema);
