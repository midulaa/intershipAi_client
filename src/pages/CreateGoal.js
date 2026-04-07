import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import goalService from '../services/goalService';
import { LoadingSpinner, Message } from '../components/UIComponents';
import DashboardLayout from '../components/DashboardLayout';

function CreateGoal() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    assignedTo: ''
  });
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingInterns, setLoadingInterns] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadInterns();
  }, []);

  const loadInterns = async () => {
    try {
      setLoadingInterns(true);
      setError('');
      const data = await goalService.getInterns();
      setInterns(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoadingInterns(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await goalService.createGoal(formData);
      setSuccess('Goal created successfully!');
      setTimeout(() => navigate('/manager-dashboard'), 1500);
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

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (loadingInterns) {
    return (
      <DashboardLayout title="Create Goal" subtitle="Loading...">
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Create New Goal"
      subtitle="Assign a new goal to an intern"
    >
      <div className="form-page-wrapper" style={{maxWidth: '100%'}}>
        <div className="form-container">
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

          {interns.length === 0 ? (
            <div className="text-center" style={{ padding: '40px' }}>
              <div style={{ fontSize: '48px', marginBottom: '20px' }}>👥</div>
              <h3 style={{ color: '#4a5568', marginBottom: '10px' }}>No Interns Available</h3>
              <p style={{ color: '#718096', marginBottom: '20px' }}>Please ensure interns are registered in the system before creating goals.</p>
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/manager-dashboard')}
              >
                Back to Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Goal Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                  placeholder="e.g., Build Portfolio Website"
                />
                <div className="form-help">Enter a clear, specific title for the goal</div>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  rows="4"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                  placeholder="Describe the goal objectives, requirements, and expected deliverables..."
                  style={{ minHeight: '100px' }}
                />
                <div className="form-help">Provide detailed information about what needs to be accomplished</div>
              </div>

              <div className="form-group">
                <label>Deadline *</label>
                <input
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                  min={getMinDate()}
                />
                <div className="form-help">Set a realistic deadline for goal completion</div>
              </div>

              <div className="form-group">
                <label>Assign to Intern *</label>
                <select
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                >
                  <option value="">Select an intern...</option>
                  {interns.map(intern => (
                    <option key={intern._id} value={intern._id}>
                      {intern.name} ({intern.email})
                    </option>
                  ))}
                </select>
                <div className="form-help">Choose which intern will work on this goal</div>
              </div>

              <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating Goal...' : '🎯 Create Goal'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/manager-dashboard')}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateGoal;