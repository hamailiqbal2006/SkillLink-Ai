// Base prices per service
const basePrices = {
  "ac repair": 1200,
  "electrician": 800,
  "plumber": 900,
  "mechanic": 1500,
  "tutor": 500
};

// Adjacency logic from matching engine to determine distance multiplier
const adjacencyMap = {
  "G-13": ["G-12", "F-13"],
  "F-10": ["F-9", "F-11", "G-10", "E-10"],
  "G-10": ["G-9", "G-11", "F-10", "H-10"],
  "F-11": ["F-10", "F-12", "G-11", "E-11"]
};

function getDistanceMultiplier(clientLocation, providerLocation) {
  if (!clientLocation || !providerLocation) return 1.3; // Default to far if unknown
  
  const cLoc = clientLocation.toUpperCase();
  const pLoc = providerLocation.toUpperCase();

  if (cLoc === pLoc) {
    return 1.0;
  }
  
  const adjacentZones = adjacencyMap[cLoc] || [];
  if (adjacentZones.includes(pLoc)) {
    return 1.1;
  }

  return 1.3;
}

function generatePricing(intent, matchedProvider) {
  if (!matchedProvider) {
    return null;
  }

  const { service_type, urgency, location } = intent;
  
  // 1. Base Price
  const targetService = (service_type || "").toLowerCase();
  const base_price = basePrices[targetService] || 1000; // default 1000 if not found
  
  // 2. Urgency Multiplier
  let urgency_multiplier = 1.0;
  if (urgency === "medium") urgency_multiplier = 1.2;
  if (urgency === "high") urgency_multiplier = 1.5;

  // 3. Distance Multiplier
  const distance_multiplier = getDistanceMultiplier(location, matchedProvider.location);

  // 4. Demand Factor (rating >= 4.5 gives +10%)
  const demand_adjustment = matchedProvider.rating >= 4.5 ? 1.1 : 1.0;

  // 5. Experience Bonus (>5 years gives +8%)
  const experience_adjustment = matchedProvider.experience > 5 ? 1.08 : 1.0;

  // 6. Final Price Calculation
  const calculated_price = base_price * urgency_multiplier * distance_multiplier * demand_adjustment * experience_adjustment;
  const final_price = Math.round(calculated_price);

  return {
    base_price,
    urgency_multiplier,
    distance_multiplier,
    demand_adjustment,
    experience_adjustment,
    final_price,
    explanation: `Final price calculated: base (${base_price}) x urgency (${urgency_multiplier}) x distance (${distance_multiplier}) x demand (${demand_adjustment}) x experience (${experience_adjustment}).`
  };
}

module.exports = { generatePricing };
