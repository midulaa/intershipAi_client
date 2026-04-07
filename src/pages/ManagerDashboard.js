import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import goalService from '../services/goalService';
import { LoadingSpinner, Message, StatusBadge, Card } from '../components/UIComponents';
import DashboardLayout from '../components/DashboardLayout';

function ManagerDashboard() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  useEffect(() => {
    if (!user || user.role !== 'manager') {
      navigate('/login');
      return;
    }
    loadGoals();
  }, []); // Empty dependency array to run only once

  const loadGoals = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await goalService.getGoals();
      setGoals(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getGoalStats = () => {
    const total = goals.length;
    const completed = goals.filter(g => g.status === 'completed').length;
    const pending = goals.filter(g => g.status === 'pending').length;
    const inProgress = goals.filter(g => g.status === 'in_progress').length;

    return { total, completed, pending, inProgress };
  };

  const stats = getGoalStats();

  if (!user) {
    return <LoadingSpinner />;
  }

  return (
    <DashboardLayout
      title="Manager Dashboard"
      subtitle="Manage goals and track intern progress"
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
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#319795', marginBottom: '5px' }}>
              {stats.inProgress}
            </div>
            <div style={{ color: '#718096', fontSize: '14px' }}>In Progress</div>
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
      </div>

      {/* Goals Section */}
      <Card title="Goals Overview">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <p style={{ color: '#718096', fontSize: '14px' }}>Manage and track all assigned goals</p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/create-goal')}
          >
            + Create New Goal
          </button>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : goals.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎯</div>
            <h3 style={{ color: '#4a5568', marginBottom: '10px' }}>No Goals Created Yet</h3>
            <p style={{ color: '#718096', marginBottom: '20px' }}>Start by creating your first goal for an intern</p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/create-goal')}
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div>
            {goals.map(goal => (
              <div key={goal._id} className="goal-item">
                <div className="goal-item-wrapper">
                  <div className="goal-item-content">
                    <h4 className="goal-title">{goal.title}</h4>
                    <p className="goal-description">{goal.description}</p>

                    <div className="goal-meta">
                      <span><strong>Assigned to:</strong> {goal.assignedTo?.name || 'Unassigned'}</span>
                      <span><strong>Deadline:</strong> {new Date(goal.deadline).toLocaleDateString()}</span>
                      <span><strong>Created:</strong> {new Date(goal.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="goal-item-actions">
                    <StatusBadge status={goal.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
}

export default ManagerDashboard;