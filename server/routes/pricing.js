import express from 'express';

const router = express.Router();

// Smart Price Estimation Engine
router.post('/estimate', async (req, res) => {
    try {
        const {
            vehicleType,
            pickupLocation,
            dropoffLocation,
            pickupDate,
            hours = 4,
            specialRequirements = [],
        } = req.body;

        if (!vehicleType) {
            return res.status(400).json({ message: 'Vehicle type is required' });
        }

        // Base rates per vehicle type
        const baseRates = {
            '10-ton': 150,
            '5-ton': 90,
            'pickup': 50,
            'mini-truck': 70,
            'refrigerated': 200,
        };

        const baseRate = baseRates[vehicleType] || 100;
        const basePrice = baseRate * Math.max(1, hours / 4);

        // Time-of-day surge pricing
        const hour = new Date(pickupDate || Date.now()).getHours();
        let surgeFactor = 1.0;
        let surgeReason = null;
        if (hour >= 7 && hour <= 9) { surgeFactor = 1.25; surgeReason = 'Morning rush hour'; }
        else if (hour >= 17 && hour <= 20) { surgeFactor = 1.30; surgeReason = 'Evening rush hour'; }
        else if (hour < 6 || hour >= 22) { surgeFactor = 1.20; surgeReason = 'Late night surcharge'; }

        // Day-of-week pricing
        const dayOfWeek = new Date(pickupDate || Date.now()).getDay();
        let dayMultiplier = 1.0;
        let dayReason = null;
        if (dayOfWeek === 0 || dayOfWeek === 6) { dayMultiplier = 1.15; dayReason = 'Weekend premium'; }

        // Special requirements
        let addOns = [];
        if (specialRequirements.includes('fragile')) addOns.push({ label: 'Fragile item handling', amount: 25 });
        if (specialRequirements.includes('refrigeration')) addOns.push({ label: 'Refrigeration', amount: 40 });
        if (specialRequirements.includes('crane')) addOns.push({ label: 'Crane service', amount: 80 });
        if (specialRequirements.includes('insurance')) addOns.push({ label: 'Premium insurance', amount: 30 });

        const addOnTotal = addOns.reduce((sum, a) => sum + a.amount, 0);
        const surgeAmount = basePrice * (surgeFactor - 1) * dayMultiplier;
        const subtotal = basePrice * surgeFactor * dayMultiplier + addOnTotal;
        const platformFee = Math.round(subtotal * 0.08); // 8% platform fee
        const finalPrice = Math.round(subtotal + platformFee);

        // Simulated distance (would use real geocoding API)
        const estimatedDistance = Math.floor(Math.random() * 20) + 5; // 5-25 km

        // Neural Weather Override (Simulated)
        const weatherTypes = ['clear', 'rainy', 'thunderstorm', 'monsoon'];
        const currentWeather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
        let weatherFactor = 1.0;
        let weatherReason = '';

        if (currentWeather === 'rainy') { weatherFactor = 1.10; weatherReason = 'Light rain slowdown'; }
        else if (currentWeather === 'thunderstorm') { weatherFactor = 1.25; weatherReason = 'Severe storm alert'; }
        else if (currentWeather === 'monsoon') { weatherFactor = 1.40; weatherReason = 'Monsoon flooding override'; }

        const weatherSurcharge = subtotal * (weatherFactor - 1);
        const finalPriceWithWeather = Math.round(finalPrice + weatherSurcharge);

        res.json({
            vehicleType,
            estimatedDistance: `${estimatedDistance} km`,
            breakdown: {
                basePrice: Math.round(basePrice),
                surgeAmount: Math.round(surgeAmount),
                weatherSurcharge: Math.round(weatherSurcharge),
                addOns,
                subtotal: Math.round(subtotal),
                platformFee,
                total: finalPriceWithWeather,
            },
            surge: surgeReason || dayReason ? {
                active: true,
                reason: [surgeReason, dayReason].filter(Boolean).join(' + '),
                factor: `${Math.round((surgeFactor * dayMultiplier - 1) * 100)}%`,
            } : { active: false },
            weatherOverride: weatherFactor > 1 ? {
                active: true,
                type: currentWeather,
                reason: weatherReason,
                factor: `+${Math.round((weatherFactor - 1) * 100)}%`
            } : { active: false },
            savingsTip: finalPriceWithWeather > 120
                ? `💡 Book for ${new Date(Date.now() + 86400000).toLocaleDateString('en-US', { weekday: 'long' })} morning to save up to $${Math.round(finalPriceWithWeather * 0.2)}!`
                : '✅ You\'ve got a great rate!',
        });

    } catch (err) {
        res.status(500).json({ message: 'Pricing error', error: err.message });
    }
});

export default router;
