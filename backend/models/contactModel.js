const { pool } = require('../config/db');

async function getContactsByUser(userId) {
  const [rows] = await pool.execute(
    'SELECT contact_id, user_id, contact_name, phone_number, relationship, created_at FROM emergency_contacts WHERE user_id = ? ORDER BY contact_id ASC',
    [userId]
  );
  return rows;
}

async function getContactByIdForUser(contactId, userId) {
  const [rows] = await pool.execute(
    'SELECT contact_id, user_id, contact_name, phone_number, relationship, created_at FROM emergency_contacts WHERE contact_id = ? AND user_id = ? LIMIT 1',
    [contactId, userId]
  );
  return rows[0] || null;
}

async function createContact({ userId, contactName, phoneNumber, relationship }) {
  const [result] = await pool.execute(
    'INSERT INTO emergency_contacts (user_id, contact_name, phone_number, relationship) VALUES (?, ?, ?, ?)',
    [userId, contactName, phoneNumber, relationship]
  );
  return getContactByIdForUser(result.insertId, userId);
}

async function updateContact({ contactId, userId, contactName, phoneNumber, relationship }) {
  const [result] = await pool.execute(
    'UPDATE emergency_contacts SET contact_name = ?, phone_number = ?, relationship = ? WHERE contact_id = ? AND user_id = ?',
    [contactName, phoneNumber, relationship, contactId, userId]
  );
  if (result.affectedRows === 0) return null;
  return getContactByIdForUser(contactId, userId);
}

async function deleteContact(contactId, userId) {
  const [result] = await pool.execute(
    'DELETE FROM emergency_contacts WHERE contact_id = ? AND user_id = ?',
    [contactId, userId]
  );
  return result.affectedRows > 0;
}

module.exports = {
  getContactsByUser,
  getContactByIdForUser,
  createContact,
  updateContact,
  deleteContact,
};
