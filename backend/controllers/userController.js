const userModel = require('../models/userModel');
const contactModel = require('../models/contactModel');
const journeyModel = require('../models/journeyModel');
const locationModel = require('../models/locationModel');

async function getProfile(req, res, next) {
  try {
    const user = await userModel.findById(req.user.user_id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const [contacts, recentJourneys, locationSession] = await Promise.all([
      contactModel.getContactsByUser(req.user.user_id),
      journeyModel.getRecentJourneysByUser(req.user.user_id, 5),
      locationModel.getLatestSessionByUser(req.user.user_id),
    ]);

    return res.json({
      success: true,
      user,
      summary: {
        trusted_contacts_count: contacts.length,
        recent_journeys_count: recentJourneys.length,
        location_sharing_status: locationSession ? locationSession.sharing_status : 'stopped',
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
};
