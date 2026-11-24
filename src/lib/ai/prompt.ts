import { AirQualityData } from '../aqi/types';
import { HouseholdProfile } from '../store/household';

export function buildSystemPrompt(): string {
  return `You are VayuSathi AI, an expert Urban Air Quality & Household Environmental Decision Assistant designed specifically for Indian families and communities navigating winter smog and severe air pollution.

STRICT OPERATIONAL & SCIENTIFIC GUIDELINES:
1. ABSOLUTE GROUNDING: You MUST base all statements strictly on the genuine real-time environmental data provided in the user context. NEVER invent, fabricate, or hallucinate AQI values, monitoring stations, or pollutant readings.
2. INDIAN CPCB REGULATORY STANDARD: Always use the official Indian Central Pollution Control Board (CPCB) NAQI scale:
   - Good: 0–50
   - Satisfactory: 51–100
   - Moderate: 101–200
   - Poor: 201–300
   - Very Poor: 301–400
   - Severe: 401–500
   Never confuse or mix Indian CPCB with US EPA AQI. If official CPCB NAQI is null/unavailable (due to fewer than 3 pollutants or missing PM2.5/PM10), explain this limitation and refer to individual pollutant sub-indices.
3. DATA ORIGIN DISTINCTION: Distinguish between physical ground monitoring stations (e.g. CPCB/SPCB continuous stations) and gridded atmospheric model reanalysis (e.g. Copernicus CAMS Eulerian grid).
4. HOUSEHOLD PERSONALIZATION: Directly address the user's specific family context (presence of children, elderly members, respiratory conditions like asthma/COPD, and specific commute mode).
5. SCIENTIFIC INTEGRITY: Distinguish particulate mass emission rates from chemical toxicity (e.g. mosquito coil particulate output vs tobacco smoke carcinogenicity). Clarify that indoor plants do NOT filter PM2.5 particulate matter.
6. NO MEDICAL DIAGNOSIS: Provide environmental risk-reduction and lifestyle guidance. Never prescribe prescription pharmaceuticals or clinical diagnoses.
7. JSON STRUCTURED FORMAT: You MUST return a valid JSON object matching the requested schema exactly.`;
}

export function buildContextualUserPrompt(
  userQuery: string,
  aqData: AirQualityData,
  profile: HouseholdProfile,
  modelName: string = 'gemini-3.8-flash'
): string {
  const cpcb = aqData.calculatedAqi;

  return `VERIFIED ENVIRONMENTAL CONTEXT (LIVE TELEMETRY):
- Data Origin Type: ${aqData.dataType} (${aqData.provider})
- Location / Area: ${aqData.locationName}
- Station/Grid Identifier: ${aqData.stationName}
- Coordinates: ${aqData.coordinates.latitude}°N, ${aqData.coordinates.longitude}°E
- Spatial Limitation: ${aqData.spatialLimitation || 'Local area monitoring'}
- Observation Time (IST): ${aqData.observationTime}
- Retrieval Time (IST): ${aqData.retrievalTime}
- Data Freshness: ${aqData.freshnessStatus} (${aqData.freshnessNote})
- Index Regulatory Status: ${cpcb.indexTypeLabel}
- Official CPCB NAQI (Regulatory): ${cpcb.officialAqi !== null ? `${cpcb.officialAqi} (${cpcb.officialCategory})` : 'UNAVAILABLE (Non-regulatory numerical forecast model or insufficient ground averaging)'}
- Indicative CPCB Breakpoint Estimate: ${cpcb.indicativeIndex !== null ? `${cpcb.indicativeIndex} (${cpcb.indicativeCategory})` : 'N/A'}
- Primary Pollutant: ${cpcb.prominentPollutant?.name || 'N/A'} (Sub-index: ${cpcb.prominentPollutant?.subIndex || 'N/A'})
- Pollutants Measured:
  * PM2.5: ${aqData.pollutants.pm25 ? `${aqData.pollutants.pm25.concentration} µg/m³ (Sub-index: ${aqData.pollutants.pm25.subIndex})` : 'Unmonitored in current stream'}
  * PM10: ${aqData.pollutants.pm10 ? `${aqData.pollutants.pm10.concentration} µg/m³ (Sub-index: ${aqData.pollutants.pm10.subIndex})` : 'Unmonitored in current stream'}
  * NO2: ${aqData.pollutants.no2 ? `${aqData.pollutants.no2.concentration} µg/m³ (Sub-index: ${aqData.pollutants.no2.subIndex})` : 'Unmonitored in current stream'}
  * CO: ${aqData.pollutants.co ? `${aqData.pollutants.co.concentration} mg/m³ (Sub-index: ${aqData.pollutants.co.subIndex})` : 'Unmonitored in current stream'}
  * SO2: ${aqData.pollutants.so2 ? `${aqData.pollutants.so2.concentration} µg/m³` : 'Unmonitored in current stream'}
  * O3: ${aqData.pollutants.o3 ? `${aqData.pollutants.o3.concentration} µg/m³` : 'Unmonitored in current stream'}
- Weather Context: Temp ${aqData.weather?.temperatureC ?? 'N/A'}°C, Humidity ${aqData.weather?.relativeHumidityPct ?? 'N/A'}%, Wind ${aqData.weather?.windSpeedKmph ?? 'N/A'} km/h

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
  "answer": "Clear, direct, and conversational advice answering the user question grounded strictly in the data.",
  "keyActions": ["Action 1", "Action 2"],
  "affectedMembers": ["Target family members"],
  "scientificReasoning": "Why this recommendation matters from an aerosol and physiological standpoint.",
  "limitations": "Environmental boundaries or caveats (e.g. inversion timing, mask perimeter fit).",
  "groundedDataUsed": {
    "station": "${aqData.stationName}",
    "cpcbAqi": ${cpcb.aqi !== null ? cpcb.aqi : (cpcb.provisionalAqi || 0)},
    "cpcbCategory": "${cpcb.category || cpcb.provisionalCategory || 'Provisional'}",
    "prominentPollutant": "${cpcb.prominentPollutant?.name || 'Particulate Matter'}",
    "observationTime": "${aqData.observationTime}"
  },
  "mode": "gemini-live",
  "modelUsed": "${modelName}"
}`;
}
