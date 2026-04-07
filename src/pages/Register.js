import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { LoadingSpinner, Message } from '../components/UIComponents';

function Register() {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'intern'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await authService.register(formData);
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  if (loading) {
    return (
      <div className="auth-page">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-hero">
          <div className="auth-icon">👥</div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join the Internship Tracker platform</p>
        </div>

        {error && (
          <Message type="error" onClose={() => setError('')}>
            {error}
          </Message>
        )}

        {success && (
          <Message type="success">
            {success}
          </Message>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              disabled={loading}
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              disabled={loading}
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              required
              disabled={loading}
              minLength="6"
              placeholder="Enter a password (min 6 characters)"
            />
            <div className="form-help">Password must be at least 6 characters long</div>
          </div>

          <div className="form-group">
            <label>Account Type</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              disabled={loading}
            >
              <option value="intern">Intern - Track goals and submit reports</option>
              <option value="manager">Manager - Create goals and review reports</option>
            </select>
            <div className="form-help">Choose your role in the internship program</div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary form-button" disabled={loading}>
              {loading ? 'Creating Account...' : '🎆 Create Account'}
            </button>

            <div className="form-footer">
              <span className="form-footer-text">Already have an account? </span>
              <button
                type="button"
                onClick={() => navigate('/login')}
                disabled={loading}
                className="form-link"
              >
                Sign In
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;