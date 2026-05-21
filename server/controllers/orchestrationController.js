const { processRequest } = require('../agents/antigravityAgent');
const { rankProviders } = require('../core/matchingEngine');
const { generatePricing } = require('../core/pricingEngine');

function handleProcessRequest(req, res) {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Step 1: Parse user input
    const agentIntent = processRequest(message);

    // Initialize unified response structure
    const response = {
      intent: agentIntent,
      matched_providers: [],
      best_provider: null,
      pricing: null,
      final_decision: null,
      reasoning_trace: [...agentIntent.reasoning]
    };

    if (agentIntent.requires_clarification) {
      response.reasoning_trace.push("Pipeline halted: Intent requires clarification.");
      return res.json(response);
    }

    // Step 2: Match providers
    const matchResult = rankProviders(agentIntent);
    response.reasoning_trace.push(`Matching engine matched ${matchResult.ranked_providers.length} provider(s).`);
    
    if (!matchResult || matchResult.ranked_providers.length === 0) {
      response.reasoning_trace.push("Pipeline halted: No providers found for the requested service.");
      return res.json(response);
    }

    response.matched_providers = matchResult.ranked_providers;
    response.best_provider = matchResult.best_provider;
    response.reasoning_trace.push(`Selected best provider: ${response.best_provider.name} (Score: ${response.best_provider.final_score}).`);

    // Step 3: Calculate Pricing
    const pricingResult = generatePricing(agentIntent, response.best_provider);
    response.pricing = pricingResult;
    response.reasoning_trace.push(`Pricing generated: Final cost is PKR ${pricingResult.final_price}.`);

    // Step 4: Final decision and ETA simulation
    let eta = "60 mins";
    if (agentIntent.urgency === "high") {
        eta = pricingResult.distance_multiplier <= 1.0 ? "15 mins" : "30 mins";
    } else if (agentIntent.urgency === "medium") {
        eta = pricingResult.distance_multiplier <= 1.0 ? "30 mins" : "45 mins";
    } else {
        eta = "1-2 hours";
    }

    response.final_decision = {
      provider_selected: {
          id: response.best_provider.id,
          name: response.best_provider.name,
          rating: response.best_provider.rating
      },
      final_price: pricingResult.final_price,
      service_eta: eta
    };
    
    response.reasoning_trace.push(`Pipeline execution complete. Service ETA estimated at ${eta}.`);

    return res.json(response);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

module.exports = { handleProcessRequest };
