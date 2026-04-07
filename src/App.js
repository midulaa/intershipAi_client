import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ManagerDashboard from './pages/ManagerDashboard';
import InternDashboard from './pages/InternDashboard';
import CreateGoal from './pages/CreateGoal';
import SubmitReport from './pages/SubmitReport';
import ReviewReports from './pages/ReviewReports';
import authService from './services/authService';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const user = authService.getCurrentUser();
  
  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }
  
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'manager' ? '/manager-dashboard' : '/intern-dashboard'} replace />;
  }
  
  return children;
};

// Public Route Component (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const user = authService.getCurrentUser();
  
  if (user && user.token) {
    return <Navigate to={user.role === 'manager' ? '/manager-dashboard' : '/intern-dashboard'} replace />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } />
        
        {/* Manager Routes */}
        <Route path="/manager-dashboard" element={
          <ProtectedRoute requiredRole="manager">
            <ManagerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/create-goal" element={
          <ProtectedRoute requiredRole="manager">
            <CreateGoal />
          </ProtectedRoute>
        } />
        <Route path="/review-reports" element={
          <ProtectedRoute requiredRole="manager">
            <ReviewReports />
          </ProtectedRoute>
        } />
        
        {/* Intern Routes */}
        <Route path="/intern-dashboard" element={
          <ProtectedRoute requiredRole="intern">
            <InternDashboard />
          </ProtectedRoute>
        } />
        <Route path="/submit-report/:goalId" element={
          <ProtectedRoute requiredRole="intern">
            <SubmitReport />
          </ProtectedRoute>
        } />
        
        {/* Default Route */}
        <Route path="/" element={
          <ProtectedRoute>
            <Navigate to={authService.getCurrentUser()?.role === 'manager' ? '/manager-dashboard' : '/intern-dashboard'} replace />
          </ProtectedRoute>
        } />
        
        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;