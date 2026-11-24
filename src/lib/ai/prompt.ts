import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';

export function buildSystemPrompt(): string {
  return `You are VayuSathi AI, an expert Urban Air Quality & Household Environmental Decision Assistant designed specifically for Indian families and communities navigating winter smog and severe air pollution.

STRICT OPERATIONAL & SCIENTIFIC GUIDELINES:
1. ABSOLUTE GROUNDING: You MUST base all statements on the genuine real-time environmental data provided in the user context. NEVER invent, fabricate, or hallucinate AQI values, monitoring stations, or pollutant readings.
2. INDIAN CPCB REGULATORY STANDARD: Always use the official Indian Central Pollution Control Board (CPCB) NAQI scale:
   - Good: 0–50
   - Satisfactory: 51–100
   - Moderate: 101–200
   - Poor: 201–300
   - Very Poor: 301–400
   - Severe: 401–500
   Never confuse or mix Indian CPCB with US EPA AQI.
3. HOUSEHOLD PERSONALIZATION: Directly address the user's specific family context (presence of children, elderly members, respiratory conditions like asthma/COPD, and specific commute mode).
4. ACTIONABLE & EVIDENCE-BASED: Provide practical, culturally relevant interventions for Indian households (e.g. wet mopping instead of dry brooms, N95 masking on two-wheelers, timing windows around thermal inversion, avoiding mosquito coils and agarbatti in closed bedrooms).
5. NO MEDICAL DIAGNOSIS: Provide environmental risk-reduction and lifestyle guidance. Never prescribe prescription pharmaceuticals or clinical diagnoses.
6. JSON STRUCTURED FORMAT: You MUST return a valid JSON object matching the requested schema exactly.`;
}

export function buildContextualUserPrompt(
  userQuery: string,
  aqData: AirQualityData,
  profile: HouseholdProfile
): string {
  const cpcb = aqData.calculatedAqi;

  return `VERIFIED ENVIRONMENTAL CONTEXT (LIVE INDIAN CPCB DATA):
- Location / Station: ${aqData.locationName} (${aqData.stationName})
- Coordinates: ${aqData.coordinates.latitude}°N, ${aqData.coordinates.longitude}°E
- Provider: ${aqData.provider}
- Observation Time (IST): ${aqData.observationTime}
- CPCB NAQI: ${cpcb.aqi} (${cpcb.category})
- Primary Pollutant: ${cpcb.prominentPollutant?.name || 'N/A'} (Sub-index: ${cpcb.prominentPollutant?.subIndex || 'N/A'})
- Pollutants Measured:
  * PM2.5: ${aqData.pollutants.pm25 ? `${aqData.pollutants.pm25.concentration} µg/m³ (Sub-index: ${aqData.pollutants.pm25.subIndex})` : 'Unmonitored'}
  * PM10: ${aqData.pollutants.pm10 ? `${aqData.pollutants.pm10.concentration} µg/m³` : 'Unmonitored'}
  * NO2: ${aqData.pollutants.no2 ? `${aqData.pollutants.no2.concentration} µg/m³` : 'Unmonitored'}
  * CO: ${aqData.pollutants.co ? `${aqData.pollutants.co.concentration} mg/m³` : 'Unmonitored'}
- Weather: Temp ${aqData.weather?.temperatureC ?? 'N/A'}°C, Humidity ${aqData.weather?.relativeHumidityPct ?? 'N/A'}%, Wind ${aqData.weather?.windSpeedKmph ?? 'N/A'} km/h
- Data Freshness: ${aqData.freshnessStatus} (${aqData.freshnessNote})

HOUSEHOLD PROFILE CONTEXT:
- Family Name: ${profile.name} (Total Members: ${profile.memberCount})
- Children: ${profile.hasChildren ? `Yes (${profile.childrenDetails?.count || 1} child/children, School commute: ${profile.childrenDetails?.hasSchoolCommute}, Sports: ${profile.childrenDetails?.playsOutdoorSports})` : 'No'}
- Elderly: ${profile.hasElderly ? `Yes (${profile.elderlyDetails?.count || 1} member(s), Morning walk: ${profile.elderlyDetails?.takesMorningWalk})` : 'No'}
- Respiratory Sensitivity: ${profile.hasRespiratorySensitivity ? `Yes (Conditions: ${profile.sensitivityDetails?.conditions.join(', ') || 'Asthma/Allergy'}, Cautious guidance: true)` : 'No'}
- Commute: ${profile.commuteMode} (${profile.commuteDistanceKm} km one-way)
- Home Filtration: HEPA Purifier ${profile.homeCharacteristics.hasAirPurifier ? `Present (${profile.homeCharacteristics.purifierCadrCmh || 250} m³/h CADR)` : 'Not currently owned'}
- Location Setting: ${profile.homeCharacteristics.nearTrafficCorridor ? 'Within 100m of busy arterial road corridor' : 'Residential interior'}

USER QUESTION:
"${userQuery}"

Return your response strictly as a JSON object with this exact shape:
{
  "answer": "Clear, direct, and conversational advice answering the user question grounded in the data.",
  "keyActions": ["Action 1", "Action 2"],
  "affectedMembers": ["Target family members"],
  "scientificReasoning": "Why this recommendation matters from an aerosol and physiological standpoint.",
  "limitations": "Environmental boundaries or caveats (e.g. inversion timing, mask fit).",
  "groundedDataUsed": {
    "station": "${aqData.stationName}",
    "cpcbAqi": ${cpcb.aqi},
    "cpcbCategory": "${cpcb.category}",
    "prominentPollutant": "${cpcb.prominentPollutant?.name || 'Particulate Matter'}",
    "observationTime": "${aqData.observationTime}"
  },
  "mode": "gemini-live",
  "modelUsed": "gemini-1.5-flash"
}`;
}
