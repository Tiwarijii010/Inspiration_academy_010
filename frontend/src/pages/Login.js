import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import '../global.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors

    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.user, data.token);

      // Redirect based on user role
      switch (data.user.role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'alphaadmin':
          navigate('/alphaadmin/dashboard'); // Assuming this is your alphaadmin route
          break;
        case 'student':
        default:
          navigate('/student/dashboard');
          break;
      }
    } catch (err) {
      setError(err.response?.data?.message || '❌ Login failed');
    }
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      {error && <p className="login-error">{error}</p>}

      <form onSubmit={handleSubmit} className="login-form" noValidate>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input 
            id="email"
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value.trim())} 
            required 
            autoComplete="username"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input 
            id="password"
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)} 
            required 
            autoComplete="current-password"
          />
        </div>

        <button type="submit" className="login-button">Login</button>
      </form>

      <p className="register-link">
        Don't have an account?{' '}
        <span onClick={() => navigate('/register')} className="clickable-link" role="button" tabIndex={0} onKeyPress={(e) => { if (e.key === 'Enter') navigate('/register'); }}>
          Register
        </span>
      </p>
    </div>
  );
};

export default Login;
