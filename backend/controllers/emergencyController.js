const contactModel = require('../models/contactModel');
const sosModel = require('../models/sosModel');

const SAMPLE_DEMO_CONTACTS = [
  { contact_id: 'sample-1', contact_name: 'Mom (Sample Contact)', phone_number: '+1-555-0101', relationship: 'Mother', is_sample: true },
  { contact_id: 'sample-2', contact_name: 'Friend (Sample Contact)', phone_number: '+1-555-0102', relationship: 'Friend', is_sample: true },
  { contact_id: 'sample-3', contact_name: 'Emergency Helpline', phone_number: '112', relationship: 'Public Helpline', is_sample: true },
];

async function activateEmergency(req, res, next) {
  try {
    const confirmed = Boolean(req.body.confirmed);
    if (!confirmed) {
      return res.status(400).json({
        success: false,
        message: 'Explicit user confirmation is required before preparing an SOS alert.',
      });
    }

    const latitude = req.body.latitude !== undefined && req.body.latitude !== null ? Number(req.body.latitude) : null;
    const longitude = req.body.longitude !== undefined && req.body.longitude !== null ? Number(req.body.longitude) : null;
    const note = String(req.body.note || '').trim().slice(0, 240);
    const useSampleIfEmpty = Boolean(req.body.use_sample_if_empty);

    if (latitude !== null && (Number.isNaN(latitude) || latitude < -90 || latitude > 90)) {
      return res.status(400).json({ success: false, message: 'Invalid latitude coordinate.' });
    }
    if (longitude !== null && (Number.isNaN(longitude) || longitude < -180 || longitude > 180)) {
      return res.status(400).json({ success: false, message: 'Invalid longitude coordinate.' });
    }

    const savedContacts = await contactModel.getContactsByUser(req.user.user_id);
    const targetContacts =
      savedContacts.length > 0
        ? savedContacts.map((c) => ({ ...c, is_sample: false }))
        : useSampleIfEmpty
          ? SAMPLE_DEMO_CONTACTS
          : [];

    const hasCoordinates = latitude !== null && longitude !== null;
    const mapsLink = hasCoordinates
      ? `https://www.openstreetmap.org/?mlat=${latitude.toFixed(6)}&mlon=${longitude.toFixed(6)}#map=16/${latitude.toFixed(6)}/${longitude.toFixed(6)}`
      : 'Location permission not granted / coordinates unavailable';

    const preparedAlertText = [
      `[SheRoute SOS Alert Draft - Demonstration]`,
      `Sender: ${req.user.full_name}`,
      hasCoordinates
        ? `Shared Coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        : 'Shared Coordinates: Unavailable (location permission not granted)',
      hasCoordinates ? `Map Link: ${mapsLink}` : null,
      note ? `Message: ${note}` : 'Message: Requesting immediate assistance and check-in.',
    ]
      .filter(Boolean)
      .join('\n');

    const logEntry = await sosModel.createSosLog({
      userId: req.user.user_id,
      latitude,
      longitude,
      note: note || 'SOS demonstration triggered',
      notifiedContactsCount: targetContacts.length,
      status: 'simulated_alert',
    });

    return res.status(201).json({
      success: true,
      mode: 'demonstration_simulation',
      delivery_confirmed: false,
      disclaimer:
        'Demonstration mode: An emergency alert draft was prepared and logged locally in MySQL. No real SMS, push notification, or phone call was automatically transmitted because no external telecom/SMS gateway is connected.',
      prepared_alert_text: preparedAlertText,
      location: hasCoordinates ? { latitude, longitude, map_url: mapsLink } : null,
      contacts_prepared: targetContacts,
      log: logEntry,
    });
  } catch (err) {
    return next(err);
  }
}

async function getEmergencyHistory(req, res, next) {
  try {
    const logs = await sosModel.getRecentSosLogs(req.user.user_id, 5);
    return res.json({ success: true, logs });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  activateEmergency,
  getEmergencyHistory,
};
