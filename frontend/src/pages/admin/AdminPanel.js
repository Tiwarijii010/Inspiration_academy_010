import React from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminPanel.css';

const AdminPanel = () => {
  const navigate = useNavigate();

  return (
    <div className="admin-panel-container">
      <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
        ⬅ Back to Admin Dashboard
      </button>

      <h2>Admin Panel</h2>
      <p>Select an action below:</p>

      <div className="admin-actions">
        <button onClick={() => navigate('/admin/create-question')}>
          Create Question
        </button>
        <button onClick={() => navigate('/admin/manage-questions')}>
          Manage Questions
        </button>
        <button onClick={() => navigate('/admin/analytics')}>
          View Analytics
        </button>
        {/* <button onClick={() => navigate('/admin/preview-questions')}>
          Pre-View Questions
        </button> */}
      </div>
    </div>
  );
};

export default AdminPanel;
