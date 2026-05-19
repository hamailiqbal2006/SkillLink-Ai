function processRequest(text) {
  const lowerText = text.toLowerCase();
  
  let service_type = "unknown";
  let urgency = "medium";
  let location = null;
  let constraints = {};
  let confidence = 0.5;
  let reasoning = [];
  
  reasoning.push(`Base confidence initialized at 0.5.`);

  // 1. Service Type Classification
  const acKeywords = ["ac", "air conditioner", "cooling"];
  const elecKeywords = ["electrician", "bijli", "wire", "light", "bulb"];
  const plumbKeywords = ["plumber", "plumbing", "nal", "pipe", "water", "pani", "leak"];
  const tutorKeywords = ["tutor", "padhai", "teach", "math", "science", "teacher"];
  const mechanicKeywords = ["mechanic", "car", "bike", "repair", "gaari", "auto", "kaam nahi kar raha"];

  if (acKeywords.some(k => lowerText.includes(k))) {
    service_type = "AC repair";
    confidence += 0.15;
    reasoning.push(`Matched AC repair based on keywords. Confidence +0.15.`);
  } else if (elecKeywords.some(k => lowerText.includes(k))) {
    service_type = "electrician";
    confidence += 0.15;
    reasoning.push(`Matched electrician based on keywords. Confidence +0.15.`);
  } else if (plumbKeywords.some(k => lowerText.includes(k))) {
    service_type = "plumber";
    confidence += 0.15;
    reasoning.push(`Matched plumber based on keywords. Confidence +0.15.`);
  } else if (tutorKeywords.some(k => lowerText.includes(k))) {
    service_type = "tutor";
    confidence += 0.15;
    reasoning.push(`Matched tutor based on keywords. Confidence +0.15.`);
  } else if (mechanicKeywords.some(k => lowerText.includes(k))) {
    service_type = "mechanic";
    confidence += 0.15;
    reasoning.push(`Matched mechanic based on keywords. Confidence +0.15.`);
  } else {
    reasoning.push(`No specific service type matched.`);
  }

  // 2. Urgency Classification
  const highUrgency = ["urgent", "jaldi", "fauran", "emergency", "immediately", "quick"];
  const lowUrgency = ["kal", "tomorrow", "araam se", "no hurry", "weekend"];
  
  if (highUrgency.some(k => lowerText.includes(k))) {
    urgency = "high";
    confidence += 0.10;
    reasoning.push(`High urgency detected via keywords. Confidence +0.10.`);
  } else if (lowUrgency.some(k => lowerText.includes(k))) {
    urgency = "low";
    confidence += 0.10;
    reasoning.push(`Low urgency detected via keywords. Confidence +0.10.`);
  } else {
    reasoning.push(`No explicit urgency detected. Defaulting to medium.`);
  }

  // 3. Location Classification
  const locations = ["lahore", "karachi", "islamabad", "dha", "model town", "gulberg", "clifton", "bahria town", "johar town"];
  for (let loc of locations) {
    if (lowerText.includes(loc)) {
      // Basic capitalization for aesthetic
      location = loc.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '); 
      confidence += 0.10;
      reasoning.push(`Location detected: ${location}. Confidence +0.10.`);
      break;
    }
  }

  // 4. Constraints Classification
  const budgetKeywords = ["budget", "sasta", "cheap", "kam rate", "kam paise", "inexpensive", "kam hai"];
  if (budgetKeywords.some(k => lowerText.includes(k))) {
    constraints.budget = "low";
    confidence += 0.05;
    reasoning.push(`Low budget constraint detected. Confidence +0.05.`);
  }

  const timeKeywords = ["subah", "shaam", "raat", "morning", "evening", "night", "dopahar"];
  let timeConstraint = null;
  for (let tk of timeKeywords) {
    if (lowerText.includes(tk)) {
      timeConstraint = tk;
      break;
    }
  }
  if (timeConstraint) {
    constraints.time = timeConstraint;
    confidence += 0.05;
    reasoning.push(`Time constraint detected: ${timeConstraint}. Confidence +0.05.`);
  }

  // Clean structured input check (basic heuristic)
  if (text.length > 5 && text.length < 150) {
    confidence += 0.05;
    reasoning.push(`Input is clean and well-structured. Confidence +0.05.`);
  }

  // Cap confidence at 0.95
  if (confidence > 0.95) {
    confidence = 0.95;
    reasoning.push(`Confidence capped at 0.95.`);
  }

  // Normalize confidence (floating point precision fix)
  confidence = parseFloat(confidence.toFixed(2));

  // Determine if clarification is required
  const requires_clarification = service_type === "unknown" || confidence < 0.70;
  if (requires_clarification) {
    reasoning.push(`Service unknown or confidence < 0.70. Requires clarification.`);
  }

  return {
    raw_input: text,
    service_type,
    urgency,
    location,
    constraints,
    confidence,
    requires_clarification,
    reasoning
  };
}

module.exports = { processRequest };
