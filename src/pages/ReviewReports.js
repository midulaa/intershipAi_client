import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import reportService from '../services/reportService';
import { LoadingSpinner, Message, StatusBadge, Card } from '../components/UIComponents';
import DashboardLayout from '../components/DashboardLayout';

function ReviewReports() {
  const [reports, setReports] = useState([]);
  const [feedback, setFeedback] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await reportService.getReports();
      setReports(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reportId) => {
    try {
      setActionLoading(prev => ({ ...prev, [reportId]: 'approving' }));
      await reportService.updateReport(reportId, { status: 'approved' });
      setSuccess('Report approved successfully!');
      setTimeout(() => setSuccess(''), 3000);
      loadReports();
    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading(prev => ({ ...prev, [reportId]: null }));
    }
  };

  const handleAddFeedback = async (reportId) => {
    const feedbackText = feedback[reportId]?.trim();
    if (!feedbackText) {
      setError('Please enter feedback before submitting.');
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, [reportId]: 'feedback' }));
      await reportService.updateReport(reportId, {
        feedback: feedbackText,
        status: 'needs_revision'
      });
      setFeedback(prev => ({ ...prev, [reportId]: '' }));
      setSuccess('Feedback added successfully!');
      setTimeout(() => setSuccess(''), 3000);
      loadReports();
    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading(prev => ({ ...prev, [reportId]: null }));
    }
  };

  const handleFeedbackChange = (reportId, value) => {
    setFeedback(prev => ({ ...prev, [reportId]: value }));
    if (error) setError('');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getReportStats = () => {
    const total = reports.length;
    const pending = reports.filter(r => r.status === 'pending').length;
    const approved = reports.filter(r => r.status === 'approved').length;
    const needsRevision = reports.filter(r => r.status === 'needs_revision').length;

    return { total, pending, approved, needsRevision };
  };

  const stats = getReportStats();

  return (
    <DashboardLayout
      title="Review Reports"
      subtitle="Review and provide feedback on intern reports"
    >
      {error && (
        <Message type="error" onClose={() => setError('')}>
          {error}
        </Message>
      )}

      {success && (
        <Message type="success" onClose={() => setSuccess('')}>
          {success}
        </Message>
      )}

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <Card>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea', marginBottom: '5px' }}>
              {stats.total}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>Total Reports</div>
          </div>
        </Card>

        <Card>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#d69e2e', marginBottom: '5px' }}>
              {stats.pending}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>Pending Review</div>
          </div>
        </Card>

        <Card>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#38a169', marginBottom: '5px' }}>
              {stats.approved}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>Approved</div>
          </div>
        </Card>

        <Card>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#e53e3e', marginBottom: '5px' }}>
              {stats.needsRevision}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>Need Revision</div>
          </div>
        </Card>
      </div>

      {/* Reports Section */}
      <Card title="Reports to Review">
        {loading ? (
          <LoadingSpinner />
        ) : reports.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>📋</div>
            <h3 style={{ color: '#4a5568', marginBottom: '10px' }}>No Reports to Review</h3>
            <p style={{ color: '#718096' }}>Reports will appear here when interns submit them.</p>
          </div>
        ) : (
          <div>
            <p style={{ marginBottom: '20px', color: '#718096', fontSize: '14px' }}>
              {stats.pending} reports waiting for your review
            </p>

            {reports.map(report => (
              <div key={report._id} className="report-item">
                <div className="goal-item-wrapper">
                  <div className="goal-item-content">
                    <h4 className="goal-title">🎯 {report.goalId?.title || 'Unknown Goal'}</h4>
                    <div className="goal-meta">
                      <span><strong>Intern:</strong> {report.internId?.name || 'Unknown Intern'}</span>
                      <span><strong>Submitted:</strong> {formatDate(report.submittedAt)}</span>
                      <span><strong>Hours Worked:</strong> {report.hoursWorked} hours</span>
                    </div>
                  </div>
                  <div className="goal-item-actions">
                    <StatusBadge status={report.status} />
                  </div>
                </div>

                <div className="report-content">
                  <strong>Report Content:</strong>
                  <p style={{ marginTop: '8px', lineHeight: '1.5' }}>{report.content}</p>

                  {/* Show project link if exists */}
                  {report.projectLink && (
                    <div style={{ marginTop: '10px' }}>
                      <strong>🔗 Project Link:</strong>{' '}
                      <a
                        href={report.projectLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#667eea', textDecoration: 'underline' }}
                      >
                        {report.projectLink}
                      </a>
                    </div>
                  )}

                  {/* Show uploaded file if exists */}
                  {report.fileName && (
                    <div style={{ marginTop: '10px' }}>
                      <strong>📄 Uploaded File:</strong>{' '}
                      <a
                        href={`http://localhost:5000/${report.filePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#667eea', textDecoration: 'underline' }}
                      >
                        {report.fileName}
                      </a>
                      {report.fileName.match(/\.(jpg|jpeg|png|gif)$/i) && (
                        <div style={{ marginTop: '10px' }}>
                          <img
                            src={`http://localhost:5000/${report.filePath}`}
                            alt="Uploaded file"
                            style={{
                              maxWidth: '300px',
                              maxHeight: '200px',
                              border: '1px solid #e2e8f0',
                              borderRadius: '4px'
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {report.feedback && (
                  <div className="feedback-section">
                    <strong>Previous Feedback:</strong>
                    <p style={{ marginTop: '8px', lineHeight: '1.5' }}>{report.feedback}</p>
                  </div>
                )}

                {report.status === 'pending' && (
                  <div className="report-actions">
                    <div style={{ marginBottom: '12px' }}>
                      <button
                        className="btn btn-success"
                        onClick={() => handleApprove(report._id)}
                        disabled={actionLoading[report._id]}
                      >
                        {actionLoading[report._id] === 'approving' ? 'Approving...' : '✓ Approve Report'}
                      </button>
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#2d3748' }}>
                        📝 Add Feedback (for revision):
                      </label>
                      <textarea
                        placeholder="Provide specific feedback for improvement..."
                        value={feedback[report._id] || ''}
                        onChange={(e) => handleFeedbackChange(report._id, e.target.value)}
                        style={{ width: '100%', marginBottom: '10px', minHeight: '70px' }}
                        rows="3"
                        disabled={actionLoading[report._id]}
                        className="form-group textarea"
                      />
                      <button
                        className="btn btn-warning"
                        onClick={() => handleAddFeedback(report._id)}
                        disabled={actionLoading[report._id] || !feedback[report._id]?.trim()}
                      >
                        {actionLoading[report._id] === 'feedback' ? 'Adding Feedback...' : '📝 Request Revision'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
}

export default ReviewReports;