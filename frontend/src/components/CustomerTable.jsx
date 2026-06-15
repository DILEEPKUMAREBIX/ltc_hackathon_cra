import React from 'react';

function riskBadgeClass(level) {
  switch (level) {
    case 'High':
      return 'badge badge-high';
    case 'Medium':
      return 'badge badge-medium';
    default:
      return 'badge badge-low';
  }
}

export default function CustomerTable({ customers, onEdit, onDelete }) {
  if (!customers || customers.length === 0) {
    return <p data-testid="empty-state">No CRA records found. Add a customer to get started.</p>;
  }

  return (
    <table data-testid="customer-table" className="customer-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Customer Name</th>
          <th>Country</th>
          <th>Type</th>
          <th>Product</th>
          <th>Occupation</th>
          <th>Red Flags</th>
          <th>PEP</th>
          <th>Sanction</th>
          <th>Risk Score</th>
          <th>Risk Level</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {customers.map((c) => (
          <tr key={c.id} data-testid={`customer-row-${c.id}`}>
            <td>{c.id}</td>
            <td data-testid={`customer-name-${c.id}`}>{c.customer_name}</td>
            <td>{c.country}</td>
            <td>{c.individual_type}</td>
            <td>{c.product_portfolio}</td>
            <td>{c.occupation}</td>
            <td>{c.red_flags ? 'Yes' : 'No'}</td>
            <td>{c.pep ? 'Yes' : 'No'}</td>
            <td>{c.sanction ? 'Yes' : 'No'}</td>
            <td data-testid={`risk-score-${c.id}`}>{c.risk_score}</td>
            <td>
              <span className={riskBadgeClass(c.risk_level)} data-testid={`risk-level-${c.id}`}>
                {c.risk_level}
              </span>
            </td>
            <td className="actions-cell">
              <button data-testid={`btn-edit-${c.id}`} onClick={() => onEdit(c)}>
                Edit
              </button>
              <button data-testid={`btn-delete-${c.id}`} onClick={() => onDelete(c.id)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
