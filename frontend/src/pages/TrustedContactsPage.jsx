import { useEffect, useState } from 'react';
import { UserPlus, Pencil, Trash2, Phone, Users, Check, X } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const RELATIONSHIPS = ['Mother', 'Father', 'Sister', 'Brother', 'Friend', 'Partner', 'Colleague', 'Other'];

export default function TrustedContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [form, setForm] = useState({
    contact_name: '',
    phone_number: '',
    relationship: 'Mother',
  });
  const [editingId, setEditingId] = useState(null);

  const loadContacts = async () => {
    try {
      const res = await api.get('/contacts');
      setContacts(res.data.contacts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const resetForm = () => {
    setForm({ contact_name: '', phone_number: '', relationship: 'Mother' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (form.contact_name.trim().length < 2) {
      setError('Contact name must be at least 2 characters.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone_number.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/contacts/${editingId}`, form);
        setSuccessMsg('Trusted contact updated successfully.');
      } else {
        await api.post('/contacts', form);
        setSuccessMsg('Trusted contact added successfully.');
      }
      resetForm();
      await loadContacts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (contact) => {
    setEditingId(contact.contact_id);
    setForm({
      contact_name: contact.contact_name,
      phone_number: contact.phone_number,
      relationship: contact.relationship,
    });
    setError('');
    setSuccessMsg('');
  };

  const handleDelete = async (contactId) => {
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/contacts/${contactId}`);
      if (editingId === contactId) resetForm();
      setSuccessMsg('Trusted contact deleted.');
      await loadContacts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Trusted Contacts"
      subtitle="Manage emergency contacts stored securely in your MySQL profile"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-card border border-purple-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-brand-purple flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-brand-pink" />
              {editingId ? 'Edit Trusted Contact' : 'Add Trusted Contact'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-brand-purple inline-flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            )}
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-700 flex items-center gap-1.5">
              <Check className="h-4 w-4" />
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-brand-purple uppercase mb-1.5">
                Contact Name
              </label>
              <input
                type="text"
                value={form.contact_name}
                onChange={(e) => setForm((p) => ({ ...p, contact_name: e.target.value }))}
                placeholder="e.g., Priya Sharma"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-purple-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-purple uppercase mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone_number}
                onChange={(e) => setForm((p) => ({ ...p, phone_number: e.target.value }))}
                placeholder="+91 98765 43210"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-purple-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-purple uppercase mb-1.5">
                Relationship
              </label>
              <select
                value={form.relationship}
                onChange={(e) => setForm((p) => ({ ...p, relationship: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-purple-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink/40"
              >
                {RELATIONSHIPS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-brand-purple text-white text-sm font-bold hover:bg-brand-purple-dark transition shadow-sm disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Contact' : 'Save Trusted Contact'}
            </button>
          </form>
        </div>

        {/* Saved Contacts List */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-card border border-purple-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-brand-purple flex items-center gap-2">
              <Users className="h-5 w-5 text-brand-purple" />
              Saved Trusted Contacts ({contacts.length})
            </h2>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">Loading saved contacts...</p>
          ) : contacts.length === 0 ? (
            <div className="rounded-2xl bg-brand-lavender p-8 text-center text-sm text-slate-500 border border-purple-100">
              No trusted contacts saved yet. Add your emergency contacts using the form.
            </div>
          ) : (
            <div className="space-y-3">
              {contacts.map((contact) => (
                <div
                  key={contact.contact_id}
                  className="p-4 rounded-2xl bg-brand-lavender border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-brand-purple">{contact.contact_name}</p>
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-brand-pink text-[11px] font-bold border border-pink-100">
                        {contact.relationship}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-brand-purple" />
                      {contact.phone_number}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(contact)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-brand-purple text-xs font-bold hover:bg-brand-purple-light inline-flex items-center gap-1"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(contact.contact_id)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 inline-flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
