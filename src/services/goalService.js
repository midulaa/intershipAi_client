import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const getAuthHeader = () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
};

const goalService = {
  createGoal: async (goalData) => {
    try {
      const response = await axios.post(`${API_URL}/goals`, goalData, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create goal');
    }
  },

  getGoals: async () => {
    try {
      const response = await axios.get(`${API_URL}/goals`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch goals');
    }
  },

  getInternGoals: async () => {
    try {
      const response = await axios.get(`${API_URL}/goals/intern`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch intern goals');
    }
  },

  getInterns: async () => {
    try {
      const response = await axios.get(`${API_URL}/users/interns`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch interns');
    }
  },

  updateGoalStatus: async (goalId, status) => {
    try {
      const response = await axios.put(`${API_URL}/goals/${goalId}`, { status }, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update goal status');
    }
  }
};

export default goalService;