import { aiApi } from './api.config';
import toast from 'react-hot-toast';

export const aiService = {
  async generateItinerary(request) {
    try {
      const payload = {
        destination: request.destination,
        days: Number(request.days) || 1,
        budget: Number(request.budget) || 0,
        travelStyle: request.travelStyle || 'balanced',
        interests: Array.isArray(request.interests) ? request.interests : [],
      };

      const response = await aiApi.post('/api/ai/generate', payload, {
        timeout: 180000,
        signal: request.signal,
      });

      return response.data;
    } catch (error) {
      console.error('AI generate error:', error);
      const message =
        error.response?.data?.message ||
        error.message ||
        'Failed to generate itinerary';
      toast.error(message);
      throw error;
    }
  },

  async checkHealth() {
    try {
      const response = await aiApi.get('/api/ai/health', { timeout: 5000 });
      return {
        ok: true,
        message: response.data,
      };
    } catch (error) {
      console.error('AI health check failed:', error);
      return {
        ok: false,
        message: error.message || 'AI service unavailable',
      };
    }
  },
};

export default aiService;
