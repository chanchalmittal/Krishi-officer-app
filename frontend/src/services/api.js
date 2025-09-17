import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('krishiToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('krishiToken');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// User Profile APIs
export const createUserProfile = async (profileData) => {
  try {
    const response = await api.post('/user/profile', profileData);
    return response.data;
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
};

export const getUserProfile = async (userId) => {
  try {
    const response = await api.get(`/user/profile/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

export const updateUserProfile = async (userId, profileData) => {
  try {
    const response = await api.put(`/user/profile/${userId}`, profileData);
    return response.data;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Chat APIs
export const sendMessage = async (message, user, conversationId = null) => {
  try {
    const response = await api.post('/chat/message', {
      message,
      userId: user?.id,
      userProfile: user,
      conversationId,
      timestamp: new Date()
    });
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const getConversationHistory = async (userId, limit = 50) => {
  try {
    const response = await api.get(`/chat/history/${userId}?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching conversation history:', error);
    throw error;
  }
};

export const getConversation = async (conversationId) => {
  try {
    const response = await api.get(`/chat/conversation/${conversationId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching conversation:', error);
    throw error;
  }
};

// Image Upload and Analysis APIs
export const uploadImage = async (imageData, message, user) => {
  try {
    const formData = new FormData();
    formData.append('image', imageData.file);
    formData.append('message', message);
    formData.append('userId', user?.id);
    formData.append('userProfile', JSON.stringify(user));

    const response = await api.post('/chat/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

// Feedback APIs
export const submitFeedback = async (messageId, feedback, userId) => {
  try {
    const response = await api.post('/feedback', {
      messageId,
      feedback,
      userId,
      timestamp: new Date()
    });
    return response.data;
  } catch (error) {
    console.error('Error submitting feedback:', error);
    throw error;
  }
};

// Escalation APIs
export const escalateQuery = async (message, user, context = {}) => {
  try {
    const response = await api.post('/escalate', {
      message,
      userId: user?.id,
      userProfile: user,
      context,
      timestamp: new Date()
    });
    return response.data;
  } catch (error) {
    console.error('Error escalating query:', error);
    throw error;
  }
};

// Agricultural Data APIs
export const getCropInfo = async (cropName, location) => {
  try {
    const response = await api.get(`/agriculture/crop-info`, {
      params: { crop: cropName, location }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching crop info:', error);
    throw error;
  }
};

export const getWeatherData = async (location) => {
  try {
    const response = await api.get(`/agriculture/weather`, {
      params: { location }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching weather data:', error);
    throw error;
  }
};

export const getMarketPrices = async (crops, location) => {
  try {
    const response = await api.get(`/agriculture/market-prices`, {
      params: { crops: crops.join(','), location }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching market prices:', error);
    throw error;
  }
};

export const getSubsidyInfo = async (location, cropType) => {
  try {
    const response = await api.get(`/agriculture/subsidies`, {
      params: { location, cropType }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching subsidy info:', error);
    throw error;
  }
};

// Plant Disease Detection API
export const analyzePlantDisease = async (imageFile) => {
  try {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await api.post('/agriculture/disease-detection', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error analyzing plant disease:', error);
    throw error;
  }
};

// Speech Services APIs
export const transcribeSpeech = async (audioBlob, language = 'en') => {
  try {
    const formData = new FormData();
    formData.append('audio', audioBlob);
    formData.append('language', language);

    const response = await api.post('/speech/transcribe', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error transcribing speech:', error);
    throw error;
  }
};

export const synthesizeSpeech = async (text, language = 'ml') => {
  try {
    const response = await api.post('/speech/synthesize', {
      text,
      language
    }, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    console.error('Error synthesizing speech:', error);
    throw error;
  }
};

// Analytics APIs
export const getAnalytics = async (userId, timeRange = '30d') => {
  try {
    const response = await api.get(`/analytics/${userId}?range=${timeRange}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching analytics:', error);
    throw error;
  }
};

// Health check
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw error;
  }
};

export default api;