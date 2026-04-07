import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import reportService from '../services/reportService';
import goalService from '../services/goalService';
import { LoadingSpinner, Message } from '../components/UIComponents';
import DashboardLayout from '../components/DashboardLayout';

function SubmitReport() {
  const [formData, setFormData] = useState({
    content: '',
    hoursWorked: '',
    projectLink: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [goal, setGoal] = useState(null);
  const [existingReport, setExistingReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { goalId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, [goalId]);

  const loadData = async () => {
    try {
      setLoadingData(true);
      setError('');

      // Load goal and existing reports
      const [goals, reports] = await Promise.all([
        goalService.getInternGoals(),
        reportService.getInternReports()
      ]);

      const currentGoal = goals.find(g => g._id === goalId);
      if (!currentGoal) {
        setError('Goal not found or you do not have access to this goal.');
        return;
      }

      const currentReport = reports.find(r => r.goalId?._id === goalId);

      setGoal(currentGoal);
      setExistingReport(currentReport);

      // Pre-fill form if editing existing report
      if (currentReport) {
        setFormData({
          content: currentReport.content,
          hoursWorked: currentReport.hoursWorked.toString(),
          projectLink: currentReport.projectLink || ''
        });
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const submitData = new FormData();
      submitData.append('goalId', goalId);
      submitData.append('content', formData.content);
      submitData.append('hoursWorked', formData.hoursWorked);
      submitData.append('projectLink', formData.projectLink);

      if (selectedFile) {
        submitData.append('file', selectedFile);
      }

      if (existingReport) {
        // Update existing report
        await reportService.updateReportWithFile(existingReport._id, submitData);
        setSuccess('Report updated and resubmitted successfully!');
      } else {
        // Create new report
        await reportService.submitReportWithFile(submitData);
        setSuccess('Report submitted successfully!');
      }
      setTimeout(() => navigate('/intern-dashboard'), 1500);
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const isOverdue = goal && new Date(goal.deadline) < new Date();
  const isEditing = existingReport !== null;
  const needsRevision = existingReport && existingReport.status === 'needs_revision';

  if (loadingData) {
    return (
      <DashboardLayout title="Submit Report" subtitle="Loading...">
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  if (!goal) {
    return (
      <DashboardLayout title="Submit Report" subtitle="Goal not found">
        <div className="form-container">
          <div className="text-center" style={{ padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>⚠️</div>
            <h3 style={{ color: '#4a5568', marginBottom: '10px' }}>Goal Not Found</h3>
            <p style={{ color: '#718096', marginBottom: '20px' }}>The goal you're trying to access doesn't exist or you don't have permission to view it.</p>
            <button className="btn btn-primary" onClick={() => navigate('/intern-dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={isEditing ? 'Edit Report' : 'Submit Report'}
      subtitle={`For goal: ${goal.title}`}
    >
      <div className="form-page-wrapper">
        {/* Goal Information Card */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="card-header">
            <h3 className="card-title">🎯 {goal.title}</h3>
          </div>
          <div className="card-content">
            <p style={{ marginBottom: '10px' }}>{goal.description}</p>
            <div style={{ display: 'flex', gap: '20px', fontSize: '14px', color: '#718096' }}>
              <span><strong>Deadline:</strong> {new Date(goal.deadline).toLocaleDateString()}</span>
              {isOverdue && (
                <span style={{ color: '#e53e3e', fontWeight: 'bold' }}>
                  ⚠️ Overdue - Please submit as soon as possible
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Manager Feedback (if revision required) */}
        {needsRevision && existingReport.feedback && (
          <div className="feedback-section" style={{ marginBottom: '20px' }}>
            <strong>📝 Manager Feedback:</strong>
            <p style={{ margin: '8px 0 0 0' }}>{existingReport.feedback}</p>
            <p style={{ margin: '10px 0 0 0', fontSize: '14px', opacity: 0.8 }}>
              Please address the feedback above and resubmit your report.
            </p>
          </div>
        )}

        {/* Report Form */}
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

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Report Content *</label>
              <textarea
                rows="6"
                name="content"
                placeholder="Describe your progress, challenges faced, accomplishments, and next steps..."
                value={formData.content}
                onChange={handleInputChange}
                required
                disabled={loading}
                style={{ minHeight: '120px' }}
              />
              <div className="form-help">
                {needsRevision
                  ? 'Please update your report based on the manager feedback above.'
                  : 'Provide detailed information about your work on this goal.'
                }
              </div>
            </div>

            <div className="form-group">
              <label>Project Link (Optional)</label>
              <input
                type="url"
                name="projectLink"
                placeholder="https://github.com/username/project or https://myproject.com"
                value={formData.projectLink}
                onChange={handleInputChange}
                disabled={loading}
              />
              <div className="form-help">
                Share a link to your deployed project, GitHub repository, or demo.
              </div>
            </div>

            <div className="form-group">
              <label>Upload File (Optional)</label>
              <div className={`file-upload ${selectedFile ? 'file-selected' : ''}`}>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.txt"
                  onChange={handleFileChange}
                  disabled={loading}
                  style={{ marginBottom: '10px' }}
                />
                <div style={{ fontSize: '14px', color: '#718096' }}>
                  Upload screenshots, documents, or other files (Max 10MB)
                  <br />
                  Supported: Images, PDF, Word docs, Text files
                </div>
              </div>

              {selectedFile && (
                <div style={{ marginTop: '10px', padding: '10px', background: '#f0fff4', borderRadius: '4px', border: '1px solid #9ae6b4' }}>
                  <strong style={{ color: '#2f855a' }}>✓ Selected:</strong> {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              )}

              {existingReport && existingReport.fileName && !selectedFile && (
                <div style={{ marginTop: '10px', padding: '10px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                  <strong>Current file:</strong> {existingReport.fileName}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Hours Worked *</label>
              <input
                type="number"
                name="hoursWorked"
                min="0"
                max="168"
                step="0.5"
                value={formData.hoursWorked}
                onChange={handleInputChange}
                required
                disabled={loading}
                placeholder="e.g., 8.5"
              />
              <div className="form-help">
                Enter the total hours spent working on this goal.
              </div>
            </div>

            <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading
                  ? (isEditing ? 'Updating Report...' : 'Submitting Report...')
                  : (isEditing ? '📝 Update Report' : '📤 Submit Report')
                }
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/intern-dashboard')}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default SubmitReport;