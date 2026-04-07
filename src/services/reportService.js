import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const getAuthHeader = () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
};

const reportService = {
  submitReport: async (reportData) => {
    try {
      const response = await axios.post(`${API_URL}/reports`, reportData, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to submit report');
    }
  },

  submitReportWithFile: async (formData) => {
    try {
      const response = await axios.post(`${API_URL}/reports`, formData, {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to submit report');
    }
  },

  getReports: async () => {
    try {
      const response = await axios.get(`${API_URL}/reports`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch reports');
    }
  },

  getInternReports: async () => {
    try {
      const response = await axios.get(`${API_URL}/reports/intern`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch intern reports');
    }
  },

  updateReport: async (reportId, updateData) => {
    try {
      const response = await axios.put(`${API_URL}/reports/${reportId}`, updateData, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update report');
    }
  },

  updateReportWithFile: async (reportId, formData) => {
    try {
      const response = await axios.put(`${API_URL}/reports/${reportId}`, formData, {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update report');
    }
  }
};

export default reportService;