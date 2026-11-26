const routeSafetyModel = require('../models/routeSafetyModel');
const journeyModel = require('../models/journeyModel');
const feedbackModel = require('../models/feedbackModel');

const PRESET_LOCATIONS = {
  'central station': { lat: 28.6428, lng: 77.2195, label: 'Central Metro & Rail Station' },
  'city library': { lat: 28.6315, lng: 77.2167, label: 'City Public Library' },
  'university campus': { lat: 28.6889, lng: 77.209, label: 'University Main Campus' },
  'tech park': { lat: 28.6139, lng: 77.2295, label: 'Civic Tech Park' },
  'general hospital': { lat: 28.628, lng: 77.241, label: 'General District Hospital' },
  'market square': { lat: 28.6353, lng: 77.225, label: 'Market Square Plaza' },
};

const ROUTE_COLORS = ['#54216D', '#E94B91', '#0D9488'];

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function deterministicOffset(seedText) {
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 10000;
  }
  const latOffset = ((hash % 40) - 20) * 0.0009;
  const lngOffset = (((Math.floor(hash / 40)) % 40) - 20) * 0.0009;
  return { latOffset, lngOffset };
}

async function geocodePlace(placeText, fallbackStartCoords) {
  const normalized = String(placeText || '').trim().toLowerCase();
  for (const key of Object.keys(PRESET_LOCATIONS)) {
    if (normalized.includes(key)) {
      return { ...PRESET_LOCATIONS[key], source: 'Preset Sample Coordinate' };
    }
  }

  // Try OpenStreetMap Nominatim when network access is available
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(placeText)}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'SheRoute-SafetyApp/1.0' },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return {
          lat: Number(data[0].lat),
          lng: Number(data[0].lon),
          label: placeText,
          source: 'OpenStreetMap Nominatim',
        };
      }
    }
  } catch (_) {
    // Offline or timeout: fall back cleanly to deterministic demo coordinates near start
  }

  const baseLat = fallbackStartCoords ? fallbackStartCoords.lat : 28.6315;
  const baseLng = fallbackStartCoords ? fallbackStartCoords.lng : 77.2167;
  const offset = deterministicOffset(normalized || 'destination');
  const dLat = Math.abs(offset.latOffset) < 0.005 ? 0.014 : offset.latOffset;
  const dLng = Math.abs(offset.lngOffset) < 0.005 ? 0.018 : offset.lngOffset;

  return {
    lat: Number((baseLat + dLat).toFixed(6)),
    lng: Number((baseLng + dLng).toFixed(6)),
    label: placeText,
    source: 'Sample Demonstration Coordinate',
  };
}

function buildCurvedWaypoints(start, end, bendFactor) {
  const points = [];
  const steps = 12;
  const dLat = end.lat - start.lat;
  const dLng = end.lng - start.lng;
  const perpLat = -dLng * bendFactor;
  const perpLng = dLat * bendFactor;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curve = Math.sin(Math.PI * t);
    points.push([
      Number((start.lat + dLat * t + perpLat * curve).toFixed(6)),
      Number((start.lng + dLng * t + perpLng * curve).toFixed(6)),
    ]);
  }
  return points;
}

async function fetchOsrmRoutes(start, end) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const url = `https://router.project-osrm.org/route/v1/foot/${start.lng},${start.lat};${end.lng},${end.lat}?alternatives=true&overview=full&geometries=geojson`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) return null;
    const data = await response.json();
    if (!data || data.code !== 'Ok' || !Array.isArray(data.routes) || data.routes.length === 0) {
      return null;
    }

    return data.routes.slice(0, 3).map((route) => ({
      distanceKm: Number((route.distance / 1000).toFixed(2)),
      durationMin: Math.max(3, Math.round(route.duration / 60)),
      coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      geometrySource: 'OpenStreetMap / OSRM Routing API',
    }));
  } catch (_) {
    return null;
  }
}

function calculateIndicativeSafetyScore(safetyRecord, communityFeedback = null) {
  if (!safetyRecord) {
    return {
      indicative_score: null,
      rating_label: 'Data Unavailable',
      breakdown: null,
    };
  }

  const baseLighting = Math.min(100, Math.max(0, Number(safetyRecord.lighting_score) || 0));
  const brokenLightReports = communityFeedback ? Number(communityFeedback.broken_streetlight_reports) || 0 : 0;
  const lightingComponent = Math.max(0, baseLighting - Math.min(30, brokenLightReports * 10));

  const baseConcerns = Math.max(0, Number(safetyRecord.reported_concerns) || 0);
  const communityProblemReports = communityFeedback ? Number(communityFeedback.problem_reports) || 0 : 0;
  const concernComponent = Math.max(0, 100 - (baseConcerns + communityProblemReports) * 15);

  const emergencyAccessComponent = Math.min(
    100,
    (Number(safetyRecord.nearby_police_stations) || 0) * 20 +
      (Number(safetyRecord.nearby_hospitals) || 0) * 15
  );
  const publicPlacesComponent = Math.min(100, (Number(safetyRecord.public_facilities) || 0) * 5);

  const baseWeightedScore =
    lightingComponent * 0.35 +
    concernComponent * 0.25 +
    emergencyAccessComponent * 0.25 +
    publicPlacesComponent * 0.15;

  const hasCommunity = communityFeedback && Number(communityFeedback.report_count) > 0 && communityFeedback.avg_rating;
  const communityRatingScore = hasCommunity ? Math.min(100, Number(communityFeedback.avg_rating) * 20) : null;
  const weightedScore = Math.round(
    hasCommunity ? baseWeightedScore * 0.8 + communityRatingScore * 0.2 : baseWeightedScore
  );

  let ratingLabel = 'Lower Indicator Coverage';
  if (weightedScore >= 78) ratingLabel = 'Higher Safety Indicator Context';
  else if (weightedScore >= 60) ratingLabel = 'Moderate Safety Indicator Context';

  return {
    indicative_score: weightedScore,
    rating_label: ratingLabel,
    breakdown: {
      lighting_weight_35: lightingComponent,
      concerns_weight_25: concernComponent,
      emergency_access_weight_25: emergencyAccessComponent,
      public_places_weight_15: publicPlacesComponent,
      community_rating_score: communityRatingScore,
    },
  };
}

function buildRouteLandmarks(coordinates, safetyRecord) {
  if (!Array.isArray(coordinates) || coordinates.length < 3) return [];
  const midIdx = Math.floor(coordinates.length / 2);
  const firstQuarterIdx = Math.floor(coordinates.length / 4);
  const threeQuarterIdx = Math.floor((coordinates.length * 3) / 4);

  const landmarks = [];
  if (safetyRecord.nearby_police_stations > 0) {
    landmarks.push({
      type: 'police',
      label: `Police Assistance Point (${safetyRecord.nearby_police_stations} along corridor - Sample)`,
      position: coordinates[firstQuarterIdx],
    });
  }
  if (safetyRecord.nearby_hospitals > 0) {
    landmarks.push({
      type: 'hospital',
      label: `Medical Facility (${safetyRecord.nearby_hospitals} nearby - Sample)`,
      position: coordinates[threeQuarterIdx],
    });
  }
  if (safetyRecord.public_facilities > 0) {
    landmarks.push({
      type: 'public',
      label: `Active Public Places (${safetyRecord.public_facilities} nearby - Sample)`,
      position: coordinates[midIdx],
    });
  }
  return landmarks;
}

const DEFAULT_FALLBACK_SAFETY = [
  {
    route_id: 'route-well-lit-corridor',
    route_name: 'Main Avenue Well-Lit Corridor',
    lighting_information: 'Continuous LED street lighting reported along major intersections',
    lighting_score: 88,
    reported_concerns: 1,
    concern_summary: '1 minor visibility report near side lane (Sample)',
    nearby_police_stations: 3,
    nearby_hospitals: 2,
    public_facilities: 14,
    data_source_label: 'Sample Demonstration Data',
  },
  {
    route_id: 'route-transit-hub',
    route_name: 'Civic Transit & Market Route',
    lighting_information: 'Moderate lighting with busy commercial zones until 10:30 PM',
    lighting_score: 76,
    reported_concerns: 2,
    concern_summary: '2 crowd/congestion reports near bus depot (Sample)',
    nearby_police_stations: 2,
    nearby_hospitals: 3,
    public_facilities: 18,
    data_source_label: 'Sample Demonstration Data',
  },
  {
    route_id: 'route-shortcut-park',
    route_name: 'Park Perimeter Shortcut',
    lighting_information: 'Partial lighting; unlit segments after dusk along eastern stretch',
    lighting_score: 46,
    reported_concerns: 5,
    concern_summary: '5 low-visibility & isolated stretch reports (Sample)',
    nearby_police_stations: 1,
    nearby_hospitals: 1,
    public_facilities: 4,
    data_source_label: 'Sample Demonstration Data',
  },
];

async function searchRoutes(req, res, next) {
  try {
    const startLocationText = String(req.body.start_location || '').trim();
    const destinationText = String(req.body.destination || '').trim();
    const startCoordsInput = req.body.start_coords;
    const destCoordsInput = req.body.dest_coords;
    const routePreference = req.body.route_preference === 'fastest' ? 'fastest' : 'safety';

    if (!startLocationText || !destinationText) {
      return res.status(400).json({
        success: false,
        message: 'Both starting location and destination are required.',
      });
    }

    const startPoint =
      startCoordsInput && Number.isFinite(Number(startCoordsInput.lat)) && Number.isFinite(Number(startCoordsInput.lng))
        ? {
            lat: Number(startCoordsInput.lat),
            lng: Number(startCoordsInput.lng),
            label: startLocationText,
            source: 'Browser Geolocation / User Input',
          }
        : await geocodePlace(startLocationText, null);

    const endPoint =
      destCoordsInput && Number.isFinite(Number(destCoordsInput.lat)) && Number.isFinite(Number(destCoordsInput.lng))
        ? {
            lat: Number(destCoordsInput.lat),
            lng: Number(destCoordsInput.lng),
            label: destinationText,
            source: 'User Map Input',
          }
        : await geocodePlace(destinationText, startPoint);

    let safetyProfiles = DEFAULT_FALLBACK_SAFETY;
    let feedbackByRoute = {};
    try {
      const [dbProfiles, aggregatedFeedback] = await Promise.all([
        routeSafetyModel.getAllRouteSafetyProfiles(),
        feedbackModel.getAggregatedFeedbackByRoutes(),
      ]);
      if (dbProfiles && dbProfiles.length > 0) {
        safetyProfiles = dbProfiles;
      }
      if (aggregatedFeedback) {
        feedbackByRoute = aggregatedFeedback;
      }
    } catch (dbErr) {
      console.warn('Using fallback sample route safety profiles:', dbErr.message);
    }

    const osrmAlternatives = await fetchOsrmRoutes(startPoint, endPoint);
    const directKm = Math.max(1.2, haversineKm(startPoint.lat, startPoint.lng, endPoint.lat, endPoint.lng));

    const bendFactors = [0.22, -0.2, 0.04];
    const distanceMultipliers = [1.18, 1.12, 1.0];
    const speedMinutesPerKm = [11.5, 11.0, 10.5];

    const routes = safetyProfiles.slice(0, 3).map((profile, idx) => {
      const osrmRoute = osrmAlternatives && osrmAlternatives[idx];
      const coordinates = osrmRoute
        ? osrmRoute.coordinates
        : buildCurvedWaypoints(startPoint, endPoint, bendFactors[idx] ?? 0.15);

      const distanceKm = osrmRoute
        ? osrmRoute.distanceKm
        : Number((directKm * (distanceMultipliers[idx] ?? 1.1)).toFixed(2));
      const estimatedTimeMin = osrmRoute
        ? osrmRoute.durationMin
        : Math.max(4, Math.round(distanceKm * (speedMinutesPerKm[idx] ?? 11)));

      const communityFeedback = feedbackByRoute[profile.route_id] || {
        report_count: 0,
        avg_rating: null,
        broken_streetlight_reports: 0,
        problem_reports: 0,
        recent_reports: [],
      };
      const scoreData = calculateIndicativeSafetyScore(profile, communityFeedback);

      return {
        route_id: profile.route_id,
        route_name: profile.route_name,
        color: ROUTE_COLORS[idx] || '#54216D',
        distance_km: distanceKm,
        estimated_time_min: estimatedTimeMin,
        geometry_source: osrmRoute ? osrmRoute.geometrySource : 'Sample Demonstration Route Geometry',
        safety_data_source:
          communityFeedback.report_count > 0
            ? 'Sample Data + User Community Feedback'
            : profile.data_source_label || 'Sample Demonstration Data',
        lighting_information: profile.lighting_information,
        lighting_score: profile.lighting_score,
        reported_concerns: profile.reported_concerns,
        concern_summary: profile.concern_summary,
        nearby_police_stations: profile.nearby_police_stations,
        nearby_hospitals: profile.nearby_hospitals,
        public_facilities: profile.public_facilities,
        community_feedback: communityFeedback,
        indicative_safety_score: scoreData.indicative_score,
        safety_rating_label: scoreData.rating_label,
        score_breakdown: scoreData.breakdown,
        coordinates,
        landmarks: buildRouteLandmarks(coordinates, profile),
      };
    });

    // Sort recommended route badge cleanly without hiding alternatives
    const highestScore = Math.max(...routes.map((r) => r.indicative_safety_score || 0));
    const shortestDistance = Math.min(...routes.map((r) => r.distance_km));
    const fastestTime = Math.min(...routes.map((r) => r.estimated_time_min));

    const enrichedRoutes = routes
      .map((route) => ({
        ...route,
        badges: [
          ...(route.indicative_safety_score === highestScore ? ['Highest Safety Context'] : []),
          ...(route.estimated_time_min === fastestTime ? ['Fastest Route'] : []),
          ...(route.distance_km === shortestDistance ? ['Shortest Distance'] : []),
        ],
        is_preferred_match:
          routePreference === 'fastest'
            ? route.estimated_time_min === fastestTime
            : route.indicative_safety_score === highestScore,
      }))
      .sort((a, b) => {
        if (routePreference === 'fastest') {
          return a.estimated_time_min - b.estimated_time_min || b.indicative_safety_score - a.indicative_safety_score;
        }
        return b.indicative_safety_score - a.indicative_safety_score || a.estimated_time_min - b.estimated_time_min;
      });

    return res.json({
      success: true,
      query: {
        start_location: startLocationText,
        destination: destinationText,
        route_preference: routePreference,
        start_point: startPoint,
        end_point: endPoint,
      },
      disclaimer:
        'Safety indicators and route comparisons support informed decisions, but cannot guarantee a completely safe route. Sample safety context is clearly labeled where live civic feeds are unavailable.',
      routes: enrichedRoutes,
    });
  } catch (err) {
    return next(err);
  }
}

async function selectRoute(req, res, next) {
  try {
    const startLocation = String(req.body.start_location || '').trim();
    const destination = String(req.body.destination || '').trim();
    const distance = Number(req.body.distance);
    const estimatedTime = Number(req.body.estimated_time);
    const selectedRoute = String(req.body.selected_route || '').trim();

    if (!startLocation || !destination || !selectedRoute || Number.isNaN(distance) || Number.isNaN(estimatedTime)) {
      return res.status(400).json({
        success: false,
        message: 'Start location, destination, distance, estimated time, and selected route are required.',
      });
    }

    const journey = await journeyModel.createJourney({
      userId: req.user.user_id,
      startLocation,
      destination,
      distance: Number(distance.toFixed(2)),
      estimatedTime: Math.max(1, Math.round(estimatedTime)),
      selectedRoute,
    });

    return res.status(201).json({
      success: true,
      message: 'Selected route saved to your journey history.',
      journey,
    });
  } catch (err) {
    return next(err);
  }
}

async function getRouteHistory(req, res, next) {
  try {
    const journeys = await journeyModel.getRecentJourneysByUser(req.user.user_id, 15);
    return res.json({
      success: true,
      journeys,
    });
  } catch (err) {
    return next(err);
  }
}

async function compareRoutes(req, res, next) {
  try {
    const inputRoutes = Array.isArray(req.body.routes) ? req.body.routes : null;
    let sourceProfiles = DEFAULT_FALLBACK_SAFETY;
    let feedbackByRoute = {};
    try {
      const [dbProfiles, aggregatedFeedback] = await Promise.all([
        routeSafetyModel.getAllRouteSafetyProfiles(),
        feedbackModel.getAggregatedFeedbackByRoutes(),
      ]);
      if (dbProfiles && dbProfiles.length > 0) {
        sourceProfiles = dbProfiles;
      }
      if (aggregatedFeedback) {
        feedbackByRoute = aggregatedFeedback;
      }
    } catch (dbErr) {
      console.warn('Using fallback sample safety profiles for comparison:', dbErr.message);
    }

    const comparisonList = (inputRoutes && inputRoutes.length > 0 ? inputRoutes : sourceProfiles).map(
      (item, idx) => {
        const matchedProfile =
          sourceProfiles.find((p) => p.route_id === item.route_id) || sourceProfiles[idx] || item;
        const merged = {
          ...matchedProfile,
          ...item,
        };
        const communityFeedback = feedbackByRoute[merged.route_id] || merged.community_feedback || {
          report_count: 0,
          avg_rating: null,
          broken_streetlight_reports: 0,
          problem_reports: 0,
          recent_reports: [],
        };
        const scoreData = calculateIndicativeSafetyScore(merged, communityFeedback);

        return {
          route_id: merged.route_id || `route-${idx + 1}`,
          route_name: merged.route_name || `Route Option ${idx + 1}`,
          color: merged.color || ROUTE_COLORS[idx] || '#54216D',
          distance_km: merged.distance_km ?? Number((3.2 + idx * 0.6).toFixed(2)),
          estimated_time_min: merged.estimated_time_min ?? 18 + idx * 4,
          lighting_information: merged.lighting_information || 'Unavailable',
          lighting_score: merged.lighting_score ?? null,
          reported_concerns: merged.reported_concerns ?? null,
          concern_summary: merged.concern_summary || 'Unavailable',
          nearby_police_stations: merged.nearby_police_stations ?? 0,
          nearby_hospitals: merged.nearby_hospitals ?? 0,
          public_facilities: merged.public_facilities ?? 0,
          community_feedback: communityFeedback,
          safety_data_source:
            communityFeedback.report_count > 0
              ? 'Sample Data + User Community Feedback'
              : merged.safety_data_source || merged.data_source_label || 'Sample Demonstration Data',
          indicative_safety_score: scoreData.indicative_score,
          safety_rating_label: scoreData.rating_label,
          score_breakdown: scoreData.breakdown,
        };
      }
    );

    const bestContextRoute = [...comparisonList].sort(
      (a, b) => (b.indicative_safety_score || 0) - (a.indicative_safety_score || 0)
    )[0];
    const fastestRoute = [...comparisonList].sort(
      (a, b) => (a.estimated_time_min || 999) - (b.estimated_time_min || 999)
    )[0];

    return res.json({
      success: true,
      scoring_methodology: {
        formula:
          'Indicative Score = 35% Street Lighting + 25% Lower Reported Concerns + 25% Nearby Police & Hospitals + 15% Active Public Places',
        note: 'All safety indicator values in this initial release come from clearly labeled Sample Demonstration Data stored in MySQL unless connected to a verified civic API.',
      },
      summary: {
        highest_indicator_route: bestContextRoute ? bestContextRoute.route_name : null,
        fastest_route: fastestRoute ? fastestRoute.route_name : null,
        disclaimer:
          'No route can be guaranteed completely safe. Use these indicators alongside personal judgment and trusted contacts.',
      },
      routes: comparisonList,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  searchRoutes,
  selectRoute,
  getRouteHistory,
  compareRoutes,
};
