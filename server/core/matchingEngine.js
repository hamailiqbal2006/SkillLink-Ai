const { providers } = require('../data/providers');

// Define adjacency logic for mock Islamabad zones
const adjacencyMap = {
  "G-13": ["G-12", "F-13"],
  "F-10": ["F-9", "F-11", "G-10", "E-10"],
  "G-10": ["G-9", "G-11", "F-10", "H-10"],
  "F-11": ["F-10", "F-12", "G-11", "E-11"]
};

function getDistanceScore(clientLocation, providerLocation) {
  if (!clientLocation || !providerLocation) return 40; // Default if unknown
  
  const cLoc = clientLocation.toUpperCase();
  const pLoc = providerLocation.toUpperCase();

  if (cLoc === pLoc) {
    return 100; // Same area
  }
  
  // Check if adjacent
  const adjacentZones = adjacencyMap[cLoc] || [];
  if (adjacentZones.includes(pLoc)) {
    return 70; // Adjacent area
  }

  // Different area
  return 40;
}

function rankProviders(intent) {
  const { service_type, location } = intent;

  // 1. Filter providers by service_type match
  const targetService = (service_type || "").toLowerCase();
  
  const eligibleProviders = providers.filter(p => {
    return p.skills.some(skill => skill.toLowerCase() === targetService);
  });

  if (eligibleProviders.length === 0) {
    return {
      best_provider: null,
      ranked_providers: [],
      scoring_breakdown: {
        weights_used: {},
        explanation: "No providers matched the requested service type."
      }
    };
  }

  // 2. Weights definition
  const weights = {
    distance: 0.30,
    rating: 0.20,
    availability: 0.15,
    reliability: 0.15,
    experience: 0.10,
    cancellation_rate: 0.10
  };

  // 3. Score calculation
  const ranked = eligibleProviders.map(p => {
    // Normalize metrics to 0-100 scales
    const distanceNorm = getDistanceScore(location, p.location);
    const ratingNorm = p.rating * 20; // 5 -> 100, 4 -> 80
    const availabilityNorm = p.availability ? 100 : 0;
    const reliabilityNorm = p.reliability; // Already 0-100
    const experienceNorm = Math.min(p.experience, 10) * 10; // Cap at 10 years -> 100
    const cancellationNorm = 100 - p.cancellation_rate; // 0% -> 100, 20% -> 80

    // Apply weights
    const score = (
      (distanceNorm * weights.distance) +
      (ratingNorm * weights.rating) +
      (availabilityNorm * weights.availability) +
      (reliabilityNorm * weights.reliability) +
      (experienceNorm * weights.experience) +
      (cancellationNorm * weights.cancellation_rate)
    );

    return {
      ...p,
      final_score: parseFloat(score.toFixed(2)),
      breakdown: {
        distance_score: distanceNorm,
        rating_score: ratingNorm,
        availability_score: availabilityNorm,
        reliability_score: reliabilityNorm,
        experience_score: experienceNorm,
        cancellation_score: cancellationNorm
      }
    };
  });

  // Sort descending by score
  ranked.sort((a, b) => b.final_score - a.final_score);

  return {
    best_provider: ranked[0] || null,
    ranked_providers: ranked,
    scoring_breakdown: {
      weights_used: weights,
      explanation: "Providers are scored by normalizing each metric to a 100-point scale and applying respective weights. Distance is determined via simulated zones."
    }
  };
}

module.exports = { rankProviders };
