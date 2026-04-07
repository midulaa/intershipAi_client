import React from 'react';

export const LoadingSpinner = () => (
  <div className="loading-container">
    <div style={{
      border: '4px solid #e2e8f0',
      borderTop: '4px solid #667eea',
      borderRadius: '50%',
      width: '40px',
      height: '40px',
      animation: 'spin 1s linear infinite',
      margin: '0 auto'
    }}></div>
    <p style={{marginTop: '15px', color: '#718096', fontSize: '14px'}}>Loading...</p>
    <style>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

export const Message = ({ type, children, onClose }) => {
  const getMessageClass = () => {
    switch(type) {
      case 'success': return 'message message-success';
      case 'error': return 'message message-error';
      case 'info': return 'message message-info';
      default: return 'message message-info';
    }
  };

  return (
    <div className={getMessageClass()}>
      {children}
      {onClose && (
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            fontSize: '18px',
            cursor: 'pointer',
            color: 'inherit',
            opacity: 0.7
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};

export const StatusBadge = ({ status }) => {
  const getStatusText = (status) => {
    switch(status) {
      case 'pending': return 'Pending';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'approved': return 'Approved';
      case 'needs_revision': return 'Revision Required';
      case 'overdue': return 'Overdue';
      default: return 'Pending';
    }
  };

  const getStatusClass = (status) => {
    switch(status) {
      case 'pending': return 'status-badge status-pending';
      case 'in_progress': return 'status-badge status-in-progress';
      case 'completed': case 'approved': return 'status-badge status-completed';
      case 'needs_revision': case 'overdue': return 'status-badge status-overdue';
      default: return 'status-badge status-pending';
    }
  };

  return (
    <span className={getStatusClass(status)}>
      {getStatusText(status)}
    </span>
  );
};

export const Card = ({ title, children, className = '' }) => {
  return (
    <div className={`card ${className}`}>
      {title && (
        <div className="card-header">
          <h3 className="card-title">{title}</h3>
        </div>
      )}
      <div className="card-content">
        {children}
      </div>
    </div>
  );
};