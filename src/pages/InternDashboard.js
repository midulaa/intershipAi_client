import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import goalService from '../services/goalService';
import reportService from '../services/reportService';
import { LoadingSpinner, Message, StatusBadge, Card } from '../components/UIComponents';
import DashboardLayout from '../components/DashboardLayout';

function InternDashboard() {
  const [goals, setGoals] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  useEffect(() => {
    if (!user || user.role !== 'intern') {
      navigate('/login');
      return;
    }
    loadData();
  }, []); // Empty dependency array to run only once

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [goalsData, reportsData] = await Promise.all([
        goalService.getInternGoals(),
        reportService.getInternReports()
      ]);
      setGoals(goalsData);
      setReports(reportsData);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getGoalReport = (goalId) => {
    return reports.find(report => report.goalId?._id === goalId);
  };

  const getStatusClass = (goal, report) => {
    if (report) {
      if (report.status === 'approved') return 'status-completed';
      if (report.status === 'needs_revision') return 'status-revision';
      if (report.status === 'pending') return 'status-pending';
    }
    if (goal.status === 'completed') return 'status-completed';
    if (new Date(goal.deadline) < new Date()) return 'status-overdue';
    return 'status-pending';
  };

  const getStatusText = (goal, report) => {
    if (report) {
      if (report.status === 'approved') return 'approved';
      if (report.status === 'needs_revision') return 'needs_revision';
      if (report.status === 'pending') return 'in_progress';
    }
    if (goal.status === 'completed') return 'completed';
    if (new Date(goal.deadline) < new Date()) return 'overdue';
    return 'pending';
  };

  const getDaysUntilDeadline = (deadline) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return '1 day remaining';
    return `${diffDays} days remaining`;
  };

  const getActionButton = (goal, report) => {
    if (report) {
      if (report.status === 'approved') {
        return (
          <span className="btn btn-success" style={{ cursor: 'default' }}>
            ✓ Approved
          </span>
        );
      }
      if (report.status === 'needs_revision') {
        return (
          <button
            className="btn btn-warning"
            onClick={() => navigate(`/submit-report/${goal._id}`)}
          >
            📝 Edit Report
          </button>
        );
      }
      if (report.status === 'pending') {
        return (
          <span className="btn btn-secondary" style={{ cursor: 'default' }}>
            🕰️ Under Review
          </span>
        );
      }
    }
    return (
      <button
        className="btn btn-primary"
        onClick={() => navigate(`/submit-report/${goal._id}`)}
      >
        📝 Submit Report
      </button>
    );
  };

  const getGoalStats = () => {
    const total = goals.length;
    const completed = goals.filter(g => {
      const report = getGoalReport(g._id);
      return report && report.status === 'approved';
    }).length;
    const pending = goals.filter(g => {
      const report = getGoalReport(g._id);
      return !report || report.status === 'pending';
    }).length;
    const needsRevision = goals.filter(g => {
      const report = getGoalReport(g._id);
      return report && report.status === 'needs_revision';
    }).length;

    return { total, completed, pending, needsRevision };
  };

  const stats = getGoalStats();

  if (!user) {
    return <LoadingSpinner />;
  }

  return (
    <DashboardLayout
      title="Intern Dashboard"
      subtitle="Track your goals and submit progress reports"
    >
      {error && (
        <Message type="error" onClose={() => setError('')}>
          {error}
        </Message>
      )}

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <Card>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea', marginBottom: '5px' }}>
              {stats.total}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>Total Goals</div>
          </div>
        </Card>

        <Card>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#38a169', marginBottom: '5px' }}>
              {stats.completed}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>Completed</div>
          </div>
        </Card>

        <Card>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#d69e2e', marginBottom: '5px' }}>
              {stats.pending}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>Pending</div>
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

      {/* Goals Section */}
      <Card title="My Assigned Goals">
        {loading ? (
          <LoadingSpinner />
        ) : goals.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎯</div>
            <h3 style={{ color: '#4a5568', marginBottom: '10px' }}>No Goals Assigned Yet</h3>
            <p style={{ color: '#718096' }}>Your manager will assign goals to you soon.</p>
          </div>
        ) : (
          <div>
            <p style={{ marginBottom: '20px', color: '#718096', fontSize: '14px' }}>
              You have {stats.pending + stats.needsRevision} active goals to work on
            </p>

            {goals.map(goal => {
              const report = getGoalReport(goal._id);
              return (
                <div key={goal._id} className={`goal-item ${getStatusClass(goal, report)}`}>
                  <h4 className="goal-title">{goal.title}</h4>
                  <p className="goal-description">{goal.description}</p>

                  <div className="goal-meta">
                    <span><strong>Deadline:</strong> {new Date(goal.deadline).toLocaleDateString()}</span>
                    <span><strong>Status:</strong> <StatusBadge status={getStatusText(goal, report)} /></span>
                    <span style={{ color: getDaysUntilDeadline(goal.deadline).includes('overdue') ? '#e53e3e' : '#718096' }}>
                      {getDaysUntilDeadline(goal.deadline)}
                    </span>
                  </div>

                  {/* Show manager feedback if revision is required */}
                  {report && report.status === 'needs_revision' && report.feedback && (
                    <div className="feedback-section">
                      <strong>Manager Feedback:</strong>
                      <p style={{ margin: '5px 0 0 0' }}>{report.feedback}</p>
                    </div>
                  )}

                  {/* Show submitted report content if exists */}
                  {report && (
                    <div className="report-content">
                      <strong>Your Report:</strong>
                      <p style={{ margin: '5px 0', fontSize: '14px' }}>{report.content}</p>

                      {/* Show project link if exists */}
                      {report.projectLink && (
                        <p style={{ margin: '5px 0', fontSize: '14px' }}>
                          <strong>Project Link:</strong>{' '}
                          <a
                            href={report.projectLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#667eea', textDecoration: 'underline' }}
                          >
                            {report.projectLink}
                          </a>
                        </p>
                      )}

                      {/* Show uploaded file if exists */}
                      {report.fileName && (
                        <p style={{ margin: '5px 0', fontSize: '14px' }}>
                          <strong>Uploaded File:</strong>{' '}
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
                                  maxWidth: '200px',
                                  maxHeight: '150px',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '4px'
                                }}
                              />
                            </div>
                          )}
                        </p>
                      )}

                      <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#718096' }}>
                        Hours worked: {report.hoursWorked} |
                        Submitted: {new Date(report.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  )}

                  <div className="goal-actions">
                    {getActionButton(goal, report)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
}

export default InternDashboard;