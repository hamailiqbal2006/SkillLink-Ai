import { Provider, ServiceCategory, mockProviders } from '../data/providers';

export interface ExtractedIntent {
  serviceType: ServiceCategory | null;
  location: string | null;
  urgency: 'low' | 'medium' | 'high';
  timePreference: string | null;
  budgetSensitivity: 'low' | 'medium' | 'high';
}

export interface MatchedProvider {
  provider: Provider;
  finalScore: number;
  explanation: string;
  priceEstimate: number;
}

export interface AgentResponse {
  intent: ExtractedIntent;
  confidenceScore: number;
  needsClarification: boolean;
  clarificationMessage?: string;
  rankedProviders: MatchedProvider[];
}

export class AntigravityAgent {
  public async processRequest(input: string): Promise<AgentResponse> {
    // 1. Intent Extraction
    const { intent, confidence } = this.extractIntent(input);
    
    if (confidence < 0.6 || !intent.serviceType) {
      return {
        intent,
        confidenceScore: confidence,
        needsClarification: true,
        clarificationMessage: "Mera dost, please clarify what service you need. We support Plumber, Electrician, AC Technician, Car Mechanic, Carpenter, Beautician, and Drivers.",
        rankedProviders: []
      };
    }

    // 2. Provider Matching
    const matchedProviders = this.rankProviders(intent);
    if (matchedProviders.length === 0) {
      return {
        intent,
        confidenceScore: confidence,
        needsClarification: true,
        clarificationMessage: `Sorry, we couldn't find any available providers for ${intent.serviceType} right now.`,
        rankedProviders: []
      };
    }

    return {
      intent,
      confidenceScore: confidence,
      needsClarification: false,
      rankedProviders: matchedProviders
    };
  }

  private extractIntent(input: string): { intent: ExtractedIntent, confidence: number } {
    const lowerInput = input.toLowerCase();
    let confidence = 0.5;

    const intent: ExtractedIntent = {
      serviceType: null,
      location: null,
      urgency: 'medium',
      timePreference: null,
      budgetSensitivity: 'medium'
    };

    // Smart Service Classifier targeting strict ServiceCategory enum values
    const plumbingRegex = /(plumb|nal|pipe|water leak|wash basin|tap leak|pani leak|motor kharab|tanki|washroom)/i;
    const acRegex = /(ac repair|ac|air conditioner|cooling|gas leak|compressor|chiller|split ac)/i;
    const electricRegex = /(electric|bijli|wire|light|switch|ups|generator|fan nahi|pankha|short circuit)/i;
    const mechanicRegex = /(mechanic|car|bike|repair|engine|tyre|puncture|start nahi|battery|wheel)/i;
    const carpenterRegex = /(carpenter|lakri|wood|furniture|darwaza|door lock|sofa|table|chair)/i;
    const beauticianRegex = /(beautician|makeup|salon|haircut|facial|wax|mehndi|parlor|cosmetic)/i;
    const driverRegex = /(driver|gari chalana|chauffeur|pick drop|school duty|ride)/i;

    if (acRegex.test(lowerInput)) { intent.serviceType = 'ac'; confidence += 0.4; }
    else if (plumbingRegex.test(lowerInput)) { intent.serviceType = 'plumber'; confidence += 0.4; }
    else if (electricRegex.test(lowerInput)) { intent.serviceType = 'electrician'; confidence += 0.4; }
    else if (mechanicRegex.test(lowerInput)) { intent.serviceType = 'mechanic'; confidence += 0.4; }
    else if (carpenterRegex.test(lowerInput)) { intent.serviceType = 'carpenter'; confidence += 0.4; }
    else if (beauticianRegex.test(lowerInput)) { intent.serviceType = 'beautician'; confidence += 0.4; }
    else if (driverRegex.test(lowerInput)) { intent.serviceType = 'driver'; confidence += 0.4; }

    // Urgency
    if (/(urgent|jaldi|fauran|emergency|quick|abhi|asap)/i.test(lowerInput)) { intent.urgency = 'high'; confidence += 0.1; }
    else if (/(kal|tomorrow|aram se|weekend|relax)/i.test(lowerInput)) { intent.urgency = 'low'; confidence += 0.05; }

    // Location extraction (mock coordinates match based on area name)
    const locations = ["g-13", "f-10", "dha", "model town", "gulberg", "bahria town", "i-8"];
    for (const loc of locations) {
      if (lowerInput.includes(loc)) {
        intent.location = loc.toUpperCase();
        confidence += 0.1;
        break;
      }
    }

    if (confidence > 1.0) confidence = 1.0;
    return { intent, confidence };
  }

  private rankProviders(intent: ExtractedIntent): MatchedProvider[] {
    if (!intent.serviceType) return [];

    // Filter providers that strictly match the serviceCategory
    let eligible = mockProviders.filter(p => p.serviceCategory === intent.serviceType);

    const ranked = eligible.map(p => {
      // 1. Distance (closer = higher score) - Max 30
      const distanceScore = Math.max(0, 30 - (p.distance * 2));
      // 2. Rating (higher = better) - Max 25
      const ratingScore = (p.rating / 5) * 25;
      // 3. Availability - Max 20
      const availabilityScore = p.availability ? 20 : 0;
      
      const totalScore = distanceScore + ratingScore + availabilityScore;

      // Price Estimate modifier based on urgency
      let priceEstimate = p.priceEstimate;
      if (intent.urgency === 'high') priceEstimate = Math.round(priceEstimate * 1.2);

      return {
        provider: p,
        finalScore: parseFloat(totalScore.toFixed(2)),
        priceEstimate,
        explanation: `Distance: ${p.distance}km, Rating: ${p.rating}⭐`
      };
    });

    // Sort by descending score
    ranked.sort((a, b) => b.finalScore - a.finalScore);
    return ranked;
  }
}

export const antigravityAgent = new AntigravityAgent();
