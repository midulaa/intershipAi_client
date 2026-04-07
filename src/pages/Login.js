import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { LoadingSpinner, Message } from '../components/UIComponents';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await authService.login(formData.email, formData.password);
      navigate(user.role === 'manager' ? '/manager-dashboard' : '/intern-dashboard');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError(''); // Clear error when user starts typing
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
          <div className="auth-icon">🎯</div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your Internship Tracker account</p>
        </div>

        {error && (
          <Message type="error" onClose={() => setError('')}>
            {error}
          </Message>
        )}

        <form onSubmit={handleSubmit}>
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
              placeholder="Enter your password"
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary form-button" disabled={loading}>
              {loading ? 'Signing In...' : '🔑 Sign In'}
            </button>

            <div className="form-footer">
              <span className="form-footer-text">Don't have an account? </span>
              <button
                type="button"
                onClick={() => navigate('/register')}
                disabled={loading}
                className="form-link"
              >
                Create Account
              </button>
            </div>
          </div>
        </form>

        <div className="auth-info">
          <p>
            <strong>Demo Accounts:</strong><br />
            Manager: manager@test.com / 123456<br />
            Intern: intern@test.com / 123456
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;