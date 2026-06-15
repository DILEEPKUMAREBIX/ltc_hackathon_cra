import React, { useEffect, useState } from 'react';

const EMPTY_FORM = {
  customer_name: '',
  country: '',
  individual_type: 'Individual',
  product_portfolio: '',
  occupation: '',
  red_flags: false,
  pep: false,
  sanction: false,
  annual_income: 0,
};

const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'Singapore', 'UAE',
  'Russia', 'Pakistan', 'Nigeria', 'Cyprus',
  'Afghanistan', 'Iran', 'North Korea', 'Syria', 'Yemen', 'Myanmar', 'Libya', 'Somalia', 'Venezuela',
];

const PRODUCTS = [
  'Savings', 'Current Account', 'Loans', 'Foreign Exchange',
  'Wealth Management', 'Trade Finance', 'Correspondent Banking',
  'Private Banking', 'Crypto',
];

const OCCUPATIONS = [
  'Software Engineer', 'Doctor', 'Teacher', 'Accountant', 'Lawyer',
  'Jeweller', 'Real Estate Agent', 'Politician', 'Cash Business Owner',
  'Casino Operator', 'Arms Dealer', 'Money Service Business',
];

const INDIVIDUAL_TYPES = ['Individual', 'Corporate', 'Trust', 'Non-Profit'];

export default function CustomerForm({ initialData, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      setForm({ ...EMPTY_FORM, ...initialData });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await onSubmit({
      ...form,
      annual_income: Number(form.annual_income) || 0,
    });

    setForm(EMPTY_FORM);
  };

  const isEdit = Boolean(initialData && initialData.id);

  return (
    <form data-testid="customer-form" onSubmit={handleSubmit} className="customer-form">
      <h2>{isEdit ? 'Update Customer KYC' : 'New Customer KYC'}</h2>

      <div className="form-row">
        <label htmlFor="customer_name">Customer Name</label>
        <input
          id="customer_name"
          name="customer_name"
          data-testid="input-customer_name"
          type="text"
          value={form.customer_name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-row">
        <label htmlFor="country">Country</label>
        <select
          id="country"
          name="country"
          data-testid="select-country"
          value={form.country}
          onChange={handleChange}
          required
        >
          <option value="">-- Select Country --</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="individual_type">Individual Type</label>
        <select
          id="individual_type"
          name="individual_type"
          data-testid="select-individual_type"
          value={form.individual_type}
          onChange={handleChange}
          required
        >
          {INDIVIDUAL_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="product_portfolio">Product / Portfolio</label>
        <select
          id="product_portfolio"
          name="product_portfolio"
          data-testid="select-product_portfolio"
          value={form.product_portfolio}
          onChange={handleChange}
          required
        >
          <option value="">-- Select Product --</option>
          {PRODUCTS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="occupation">Occupation</label>
        <select
          id="occupation"
          name="occupation"
          data-testid="select-occupation"
          value={form.occupation}
          onChange={handleChange}
          required
        >
          <option value="">-- Select Occupation --</option>
          {OCCUPATIONS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="annual_income">Annual Income (INR)</label>
        <input
          id="annual_income"
          name="annual_income"
          data-testid="input-annual_income"
          type="number"
          min="0"
          value={form.annual_income}
          onChange={handleChange}
        />
      </div>

      <div className="form-row checkbox-row">
        <label>
          <input
            type="checkbox"
            name="red_flags"
            data-testid="checkbox-red_flags"
            checked={form.red_flags}
            onChange={handleChange}
          />
          Red Flags
        </label>

        <label>
          <input
            type="checkbox"
            name="pep"
            data-testid="checkbox-pep"
            checked={form.pep}
            onChange={handleChange}
          />
          PEP (Politically Exposed Person)
        </label>

        <label>
          <input
            type="checkbox"
            name="sanction"
            data-testid="checkbox-sanction"
            checked={form.sanction}
            onChange={handleChange}
          />
          Sanction List Match
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" data-testid="btn-submit">
          {isEdit ? 'Update Customer' : 'Submit'}
        </button>
        {isEdit && (
          <button type="button" data-testid="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
