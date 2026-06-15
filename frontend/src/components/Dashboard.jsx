import React, { useEffect, useState, useCallback } from 'react';
import CustomerForm from './CustomerForm.jsx';
import CustomerTable from './CustomerTable.jsx';
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '../api/client.js';

export default function Dashboard({ user, onLogout }) {
  const [customers, setCustomers] = useState([]);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCustomers();
      setCustomers(res.data);
      setError('');
    } catch (err) {
      setError('Failed to load CRA records. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleCreateOrUpdate = async (data) => {
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, data);
        showSuccess('Customer updated successfully.');
      } else {
        await createCustomer(data);
        showSuccess('Customer created successfully.');
      }
      setEditingCustomer(null);
      await loadCustomers();
      setError('');
    } catch (err) {
      setError('Failed to save customer. Please check the form values.');
    }
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingCustomer(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCustomer(id);
      showSuccess('Customer deleted successfully.');
      await loadCustomers();
    } catch (err) {
      setError('Failed to delete customer.');
    }
  };

  return (
    <div className="app-container">
      <header className="dashboard-header">
        <div>
          <h1>Customer Risk Assessment (CRA)</h1>
          <p className="subtitle">KYC-based customer risk scoring dashboard</p>
        </div>
        <div className="dashboard-userbar">
          <span data-testid="current-user">{user?.display_name}</span>
          <button type="button" data-testid="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      {error && <div data-testid="error-banner" className="banner banner-error">{error}</div>}
      {successMsg && <div data-testid="success-banner" className="banner banner-success">{successMsg}</div>}

      <CustomerForm
        initialData={editingCustomer}
        onSubmit={handleCreateOrUpdate}
        onCancel={handleCancelEdit}
      />

      <section className="records-section">
        <h2>All CRA Records</h2>
        {loading ? (
          <p data-testid="loading-indicator">Loading...</p>
        ) : (
          <CustomerTable
            customers={customers}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </section>
    </div>
  );
}