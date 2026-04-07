import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

function DashboardLayout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  const getNavigationItems = () => {
    if (user?.role === 'manager') {
      return [
        { path: '/manager-dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/create-goal', label: 'Create Goal', icon: '🎯' },
        { path: '/review-reports', label: 'Review Reports', icon: '📋' },
      ];
    }

    return [
      { path: '/intern-dashboard', label: 'Dashboard', icon: '📊' },
      { path: '/intern-dashboard', label: 'My Goals', icon: '🎯' },
    ];
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Internship Tracker</h2>
          <p>{user?.name} ({user?.role})</p>
        </div>

        <ul className="sidebar-nav">
          {getNavigationItems().map((item, index) => (
            <li key={index}>
              <a
                href="#"
                className={isActive(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
              >
                <span className="icon">{item.icon}</span>
                {item.label}
              </a>
            </li>
          ))}

          <li className="sidebar-footer">
            <button type="button" className="logout-button" onClick={handleLogout}>
              <span className="icon">🚪</span>
              Logout
            </button>
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">{title}</h1>
            {subtitle && <p className="page-subtitle">{subtitle}</p>}
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}

export default DashboardLayout;
