const contactModel = require('../models/contactModel');

const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

async function getContacts(req, res, next) {
  try {
    const contacts = await contactModel.getContactsByUser(req.user.user_id);
    return res.json({ success: true, contacts });
  } catch (err) {
    return next(err);
  }
}

async function addContact(req, res, next) {
  try {
    const contactName = String(req.body.contact_name || '').trim();
    const phoneNumber = String(req.body.phone_number || '').trim();
    const relationship = String(req.body.relationship || '').trim();

    if (!contactName || contactName.length < 2) {
      return res.status(400).json({ success: false, message: 'Contact name must be at least 2 characters.' });
    }
    if (!PHONE_REGEX.test(phoneNumber)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid contact phone number.' });
    }
    if (!relationship) {
      return res.status(400).json({ success: false, message: 'Relationship is required.' });
    }

    const contact = await contactModel.createContact({
      userId: req.user.user_id,
      contactName,
      phoneNumber,
      relationship,
    });

    return res.status(201).json({
      success: true,
      message: 'Trusted contact saved.',
      contact,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateContact(req, res, next) {
  try {
    const contactId = Number(req.params.id);
    if (!Number.isInteger(contactId) || contactId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid contact ID.' });
    }

    const contactName = String(req.body.contact_name || '').trim();
    const phoneNumber = String(req.body.phone_number || '').trim();
    const relationship = String(req.body.relationship || '').trim();

    if (!contactName || contactName.length < 2) {
      return res.status(400).json({ success: false, message: 'Contact name must be at least 2 characters.' });
    }
    if (!PHONE_REGEX.test(phoneNumber)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid contact phone number.' });
    }
    if (!relationship) {
      return res.status(400).json({ success: false, message: 'Relationship is required.' });
    }

    const updated = await contactModel.updateContact({
      contactId,
      userId: req.user.user_id,
      contactName,
      phoneNumber,
      relationship,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Trusted contact not found.' });
    }

    return res.json({
      success: true,
      message: 'Trusted contact updated.',
      contact: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteContact(req, res, next) {
  try {
    const contactId = Number(req.params.id);
    if (!Number.isInteger(contactId) || contactId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid contact ID.' });
    }

    const removed = await contactModel.deleteContact(contactId, req.user.user_id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Trusted contact not found.' });
    }

    return res.json({
      success: true,
      message: 'Trusted contact deleted.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getContacts,
  addContact,
  updateContact,
  deleteContact,
};
