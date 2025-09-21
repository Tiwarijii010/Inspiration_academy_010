import React from 'react';
import { useNavigate } from 'react-router-dom';
// import '../../global.css';
import './AlphaAdminDashboard.css';

const AlphaAdminDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="alphaadmin-dashboard">
      <h1>AlphaAdmin Dashboard</h1>
      <p>Manage your educational content here:</p>

      <nav className="alphaadmin-nav">
        <button
          onClick={() => navigate('/alphaadmin/subjects')}
          className="nav-button"
        >
          📚 Manage Subjects
        </button>
        <button
          onClick={() => navigate('/alphaadmin/chapters')}
          className="nav-button"
        >
          📘 Manage Chapters
        </button>
        <button
          onClick={() => navigate('/alphaadmin/topics')}
          className="nav-button"
        >
          🔹 Manage Topics
        </button>
        {/* <button
          onClick={() => navigate('/alphaadmin/questions')}
          className="nav-button"
        >
          ❓ Manage Questions
        </button>
        <button
          onClick={() => navigate('/alphaadmin/analytics')}
          className="nav-button"
        >
          📊 Analytics
        </button> */}
      </nav>

      <section className="alphaadmin-info">
        <p>Select any section above to manage the related content.</p>
      </section>
    </div>
  );
};

export default AlphaAdminDashboard;
