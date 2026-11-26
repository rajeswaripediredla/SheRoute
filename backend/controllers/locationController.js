const locationModel = require('../models/locationModel');

function validateCoords(latRaw, lngRaw) {
  const latitude = Number(latRaw);
  const longitude = Number(lngRaw);
  if (
    latRaw === undefined ||
    lngRaw === undefined ||
    Number.isNaN(latitude) ||
    Number.isNaN(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return { latitude, longitude };
}

async function getLocationStatus(req, res, next) {
  try {
    const session = await locationModel.getLatestSessionByUser(req.user.user_id);
    let sharedContacts = [];
    if (session && session.shared_with_contacts) {
      try {
        sharedContacts = JSON.parse(session.shared_with_contacts);
      } catch (_) {
        sharedContacts = [];
      }
    }
    return res.json({
      success: true,
      session: session ? { ...session, shared_with_contacts: sharedContacts } : null,
    });
  } catch (err) {
    return next(err);
  }
}

async function startSharing(req, res, next) {
  try {
    const optInConsent = Boolean(req.body.opt_in_consent);
    if (!optInConsent) {
      return res.status(400).json({
        success: false,
        message: 'Opt-in permission is required before starting live location sharing.',
      });
    }

    const coords = validateCoords(req.body.latitude, req.body.longitude);
    if (!coords) {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude coordinates are required.',
      });
    }

    const sharedWithContacts = Array.isArray(req.body.contact_ids) ? req.body.contact_ids : [];
    const session = await locationModel.startSharing({
      userId: req.user.user_id,
      latitude: coords.latitude,
      longitude: coords.longitude,
      sharedWithContacts,
    });

    return res.status(201).json({
      success: true,
      message: 'Live location sharing started (active while application is open).',
      session: {
        ...session,
        shared_with_contacts: sharedWithContacts,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateLocation(req, res, next) {
  try {
    const coords = validateCoords(req.body.latitude, req.body.longitude);
    if (!coords) {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude coordinates are required.',
      });
    }

    const updated = await locationModel.updateLocation({
      userId: req.user.user_id,
      latitude: coords.latitude,
      longitude: coords.longitude,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'No active location sharing session found. Start sharing first.',
      });
    }

    return res.json({
      success: true,
      message: 'Live location updated.',
      session: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function stopSharing(req, res, next) {
  try {
    const session = await locationModel.stopSharing(req.user.user_id);
    return res.json({
      success: true,
      message: 'Live location sharing stopped.',
      session,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getLocationStatus,
  startSharing,
  updateLocation,
  stopSharing,
};
