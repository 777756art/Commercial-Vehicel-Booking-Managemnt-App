# ML/AI Integration Guide for VehicleHub

Complete guide to implementing and using Machine Learning features in the VehicleHub platform.

## 🚀 Quick Start

### 1. Start the Backend with ML Services

```bash
cd server
npm install
npm run dev
```

The server will start on `http://localhost:5000` with all ML services enabled.

### 2. Start the Frontend

```bash
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

### 3. Access ML Dashboard

Navigate to `/analytics` to view ML analytics dashboard.

---

## 📊 ML Features Overview

### Feature 1: Demand Prediction
**Purpose**: Predict booking demand for specific locations and times

**How to Use:**
```bash
# In your application
const demandPrediction = await fetch('/api/ml/demand?location=downtown&vehicleType=10-ton')
const result = await demandPrediction.json()
console.log(result.prediction.predictedDemand)  // 0-100 scale
```

**Output Data:**
- `predictedDemand`: 0-100 (higher = more demand)
- `confidence`: 0-100 (prediction confidence)
- `trend`: 'increasing' | 'stable' | 'decreasing'
- `peakHours`: Array of peak time ranges
- `recommendations`: Array of actionable insights

**Real-World Application:**
- Show customers estimated wait times
- Alert drivers about high-demand periods
- Adjust platform features based on demand

---

### Feature 2: Surge Pricing
**Purpose**: Calculate optimal dynamic prices based on market conditions

**How to Use:**
```bash
const surgePrice = await fetch('/api/ml/surge-pricing', {
  method: 'POST',
  body: JSON.stringify({
    vehicleType: '10-ton',
    location: 'downtown',
    estimatedDistance: 10
  })
})
const result = await surgePrice.json()
console.log(result.surgePrice.estimatedPrice)  // Final calculated price
```

**Output Data:**
- `estimatedPrice`: Final recommended price
- `surgeFactor`: Multiplier applied (1.0 = no surge)
- `breakdown`: Detailed price calculation
- `recommendation`: Business advice

**Real-World Application:**
- Display pricing to customers before booking
- Show drivers potential earnings
- Automatically adjust prices during high demand

---

### Feature 3: Driver Matching
**Purpose**: Find the best drivers for specific bookings

**How to Use:**
```bash
const matches = await fetch('/api/ml/match-drivers', {
  method: 'POST',
  body: JSON.stringify({
    bookingId: booking._id
  })
})
const result = await matches.json()
result.matches.forEach(match => {
  console.log(`${match.name}: ${match.score}% match`)
})
```

**Scoring Factors:**
- Rating (20%): Historical customer satisfaction
- Vehicle Match (20%): Correct vehicle type
- Acceptance Rate (15%): Likelihood to accept
- Availability (15%): Recent activity
- Completion Rate (15%): Trip completion history
- Location (15%): Proximity to pickup

**Output Data:**
- `matches`: Array of 5 best matching drivers
- Each match includes:
  - `score`: 0-100 matching percentage
  - `factors`: Individual factor scores
  - `matchingReason`: Explanation string

**Real-World Application:**
- Auto-assign best drivers to bookings
- Show customer which driver will handle their booking
- Improve acceptance rates
- Reduce booking cancellations

---

### Feature 4: Route Optimization
**Purpose**: Calculate most efficient routes for deliveries

**How to Use:**
```bash
const optimized = await fetch('/api/ml/optimize-route', {
  method: 'POST',
  body: JSON.stringify({
    bookingId: booking._id,
    stops: ['warehouse', 'delivery_point']
  })
})
const result = await optimized.json()
console.log(result.optimization.metrics.distanceSaved)
```

**Algorithm:**
1. Nearest Neighbor: Find closest unvisited location
2. 2-Opt Improvement: Refine the route further

**Output Data:**
- `metrics`:
  - `distanceSaved`: km saved
  - `percentageImprovement`: % of route optimized
  - `estimatedTimeSaved`: Time saved string
  - `fuelCostSaved`: Cost reduction
  - `co2Reduced`: Environmental impact

**Real-World Application:**
- Show drivers optimal route
- Reduce fuel costs
- Improve environmental footprint
- Provide accurate ETAs

---

### Feature 5: Complete Analysis
**Purpose**: Get all ML insights for a booking in one call

**How to Use:**
```bash
const analysis = await fetch('/api/ml/complete-analysis', {
  method: 'POST',
  body: JSON.stringify({
    bookingId: booking._id,
    vehicleType: '10-ton',
    location: 'downtown',
    estimatedDistance: 10,
    stops: ['warehouse']
  })
})
const result = await analysis.json()
console.log(result.analysis)  // Contains all 4 features above
```

---

## 🔧 Implementation Examples

### Example 1: Real-Time Price Quote

```typescript
async function getQuote(location: string, vehicleType: string, distance: number) {
  // Get demand prediction
  const demandRes = await fetch(`/api/ml/demand?location=${location}&vehicleType=${vehicleType}`)
  const demand = await demandRes.json()
  
  // Calculate surge price
  const priceRes = await fetch('/api/ml/surge-pricing', {
    method: 'POST',
    body: JSON.stringify({ vehicleType, location, estimatedDistance: distance })
  })
  const pricing = await priceRes.json()
  
  return {
    price: pricing.surgePrice.estimatedPrice,
    demandLevel: demand.prediction.predictedDemand,
    waitTime: demand.prediction.estimatedWaitTime
  }
}

// Usage
const quote = await getQuote('downtown', '10-ton', 15)
console.log(`Price: ₹${quote.price}, Wait: ${quote.waitTime}`)
```

---

### Example 2: Smart Driver Assignment

```typescript
async function smartAssignDriver(booking: Booking) {
  // Find best matching drivers
  const matchRes = await fetch('/api/ml/match-drivers', {
    method: 'POST',
    body: JSON.stringify({ bookingId: booking._id })
  })
  const result = await matchRes.json()
  
  // Get the best match
  const bestDriver = result.matches[0]
  
  // Optimize route for this driver
  const routeRes = await fetch('/api/ml/optimize-route', {
    method: 'POST',
    body: JSON.stringify({ bookingId: booking._id })
  })
  const route = await routeRes.json()
  
  return {
    driver: bestDriver,
    route: route.optimization.optimizedRoute,
    eta: calculateETA(route.optimization.metrics.estimatedTimeSaved)
  }
}
```

---

### Example 3: Dashboard Analytics

```typescript
async function getMLAnalytics(days: number = 30) {
  const response = await fetch(`/api/ml/analytics?days=${days}`)
  const data = await response.json()
  
  return {
    demandAccuracy: data.summary.averageDemandAccuracy,
    routingEfficiency: data.summary.averageRoutingEfficiency,
    co2Saved: data.summary.totalCO2Saved,
    matchingSuccess: data.summary.matchingSuccess,
    totalPredictions: data.summary.totalPredictions
  }
}
```

---

## 📈 Performance Tuning

### Improving Demand Prediction

1. **Collect More Data**
   - Run system for 30+ days
   - More data = Better accuracy

2. **Add Seasonality**
   - Account for holidays
   - Weather patterns
   - Special events

3. **Verify Data Quality**
   - Check location consistency
   - Validate vehicle types
   - Monitor data completeness

### Optimizing Driver Matching

1. **Update Driver Ratings**
   - Ensure regular rating updates
   - Use consistent rating scale

2. **Track Historical Performance**
   - Monitor acceptance rates
   - Track completion rates
   - Measure customer satisfaction

3. **Fine-tune Weights**
   ```javascript
   // Current weights in ml-driver-matching.js
   ratingScore × 0.20        // 20%
   vehicleMatch × 0.20       // 20%
   acceptanceRate × 0.15     // 15%
   availability × 0.15       // 15%
   completionRate × 0.15     // 15%
   location × 0.15           // 15%
   ```

### Enhancing Route Optimization

1. **Use Real GPS Data**
   - Replace hash-based distances
   - Integrate with Maps API
   - Consider real traffic patterns

2. **Add More Stops**
   - Handle multi-stop deliveries
   - Batch similar locations
   - Optimize pickup order

---

## 🧪 Testing ML Features

### Unit Test Example

```typescript
import DemandPredictor from '../services/ml-demand-predictor'

describe('Demand Predictor', () => {
  it('should predict demand', async () => {
    const prediction = await DemandPredictor.predictDemand(
      'downtown',
      '10-ton'
    )
    
    expect(prediction.predictedDemand).toBeGreaterThanOrEqual(0)
    expect(prediction.predictedDemand).toBeLessThanOrEqual(100)
    expect(prediction.confidence).toBeGreaterThan(0)
  })
})
```

### API Test Example

```bash
# Test demand prediction
curl "http://localhost:5000/api/ml/demand?location=downtown&vehicleType=10-ton"

# Test surge pricing
curl -X POST http://localhost:5000/api/ml/surge-pricing \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleType": "10-ton",
    "location": "downtown",
    "estimatedDistance": 10
  }'

# Test driver matching
curl -X POST http://localhost:5000/api/ml/match-drivers \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"bookingId": "booking_id"}'
```

---

## 🚀 Production Deployment

### 1. Set Up ML Models

```bash
# In production environment
export ML_MODEL_VERSION=1.0
export ML_HISTORICAL_DAYS=365  # Use more data
export ML_CONFIDENCE_THRESHOLD=0.75
```

### 2. Database Optimization

```javascript
// Add indexes for ML analytics
db.mlanalytics.createIndex({ date: 1, hour: 1 })
db.mlanalytics.createIndex({ 'demand.location': 1 })
db.mlanalytics.createIndex({ 'pricing.location': 1 })
```

### 3. Monitoring

```bash
# Monitor ML service performance
curl http://localhost:5000/api/health

# Get analytics
curl http://localhost:5000/api/ml/analytics?days=7
```

### 4. Scaling

- Cache demand predictions (5-minute validity)
- Use Redis for pricing calculations
- Batch route optimization jobs
- Queue heavy computations

---

## 🐛 Debugging

### Enable Verbose Logging

```javascript
// In ml-demand-predictor.js
if (process.env.DEBUG_ML) {
  console.log('Demand Prediction:', {
    location,
    vehicleType,
    historicalDataPoints: historicalData.length,
    predictedDemand
  })
}
```

### Common Issues

**Problem**: Low prediction accuracy
- **Solution**: Check historical data availability
- **Check**: Minimum 5 data points for low confidence, 100+ for high confidence

**Problem**: Slow route optimization
- **Solution**: Reduce number of stops or implement caching
- **Check**: Route optimization complexity increases with stops

**Problem**: Inconsistent driver matching
- **Solution**: Update driver metrics regularly
- **Check**: Ensure driver ratings and stats are current

---

## 📚 Additional Resources

### Documentation Files:
- `SETUP_GUIDE.md` - Complete setup instructions
- `QUICK_START.md` - Quick start guide
- `ML_FEATURES.md` - Detailed ML features documentation

### Source Code:
```
server/
├── services/
│   ├── ml-demand-predictor.js       (1. Demand)
│   ├── ml-surge-pricing.js          (2. Pricing)
│   ├── ml-driver-matching.js        (3. Matching)
│   └── ml-route-optimizer.js        (4. Routing)
├── models/
│   └── MLAnalytics.js               (Analytics)
└── routes/
    └── ml-analytics.js              (API endpoints)
```

### Frontend:
```
src/
└── pages/
    └── MLAnalyticsPage.tsx          (ML Dashboard)
```

---

## 🎯 Next Steps

1. **Start the Application**
   ```bash
   npm run dev
   ```

2. **Test ML Features**
   - Visit `/analytics` dashboard
   - Create bookings to trigger ML predictions
   - Monitor analytics over time

3. **Customize for Your Needs**
   - Adjust weights in driver matching
   - Tune pricing factors
   - Add real location data

4. **Implement in Production**
   - Deploy backend with ML services
   - Configure monitoring
   - Set up data backup

---

## 💡 Best Practices

✅ **Do:**
- Cache predictions when possible
- Monitor model accuracy regularly
- Update historical data continuously
- Test with production data
- Document algorithm changes

❌ **Don't:**
- Ignore data quality issues
- Use stale historical data
- Hard-code ML parameters
- Skip performance testing
- Deploy without monitoring

---

## 📞 Support

For issues or questions:
1. Check documentation in `ML_FEATURES.md`
2. Review error logs in console
3. Test endpoints individually
4. Verify database connections
5. Check authorization tokens

---

**Happy Implementing! 🎉**

VehicleHub's ML/AI features are ready to optimize your platform operations and enhance user experience!
