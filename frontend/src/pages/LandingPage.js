import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../global.css';
// import homepage from '../assets/allthebooks.jpeg';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div
      className="landing-container"
      // style={{ backgroundImage: `url(${homepage})` }}
    >
      <h1>Welcome to Inspiration Academy</h1>
      <p>Your one-stop platform for learning with step-wise solutions.</p>
      <button onClick={() => navigate('/login')} className="start-button">
        🚀 Get Started
      </button>
    </div>
  );
};

export default LandingPage;
