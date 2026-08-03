import { notificationApi } from './api.config';
import toast from 'react-hot-toast';

export const notificationService = {
  async sendEmail(emailData) {
    try {
      const response = await notificationApi.post('/api/v1/notifications/email', {
        to: emailData.to,
        subject: emailData.subject,
        body: emailData.body,
        emailType: emailData.emailType || 'REMINDER',
        templateName: emailData.templateName,
        templateData: emailData.templateData || emailData.variables || {},
        userId: emailData.userId,
        sourceService: emailData.sourceService || 'frontend',
      });
      toast.success('Email sent successfully!');
      return response.data;
    } catch (error) {
      console.error('Send email error:', error);
      if (error.code !== 'ERR_NETWORK') {
        toast.error('Email service unavailable');
      }
      throw error;
    }
  },

  async sendNotification(notificationData) {
    try {
      const response = await notificationApi.post('/api/v1/notifications/email', {
        to: notificationData.userEmail,
        subject: notificationData.title || 'Trip Update',
        body: notificationData.message,
        emailType: notificationData.emailType || 'TRIP_UPDATED',
        templateName: notificationData.templateName || 'trip-update',
        templateData: {
          tripId: notificationData.tripId,
          userName: notificationData.userName,
          destination: notificationData.destination,
          status: notificationData.status,
          ...(notificationData.variables || {}),
        },
        userId: notificationData.userId,
        sourceService: 'frontend',
      });
      return response.data;
    } catch (error) {
      console.error('Send notification error:', error);
      return null;
    }
  },

  async getEvents(status = null, page = 0, size = 10) {
    try {
      let url = `/api/v1/notifications/events/paged?page=${page}&size=${size}`;
      if (status) {
        url += `&status=${status}`;
      }
      const response = await notificationApi.get(url);
      return response.data;
    } catch (error) {
      console.error('Get events error:', error);
      return { content: [], totalElements: 0 };
    }
  },

  async getEventById(eventId) {
    try {
      const response = await notificationApi.get(`/api/v1/notifications/events/${eventId}`);
      return response.data;
    } catch (error) {
      console.error('Get event error:', error);
      return null;
    }
  },

  async getStats() {
    try {
      const response = await notificationApi.get('/api/v1/notifications/stats');
      return response.data;
    } catch (error) {
      console.error('Get stats error:', error);
      return null;
    }
  },
};

export default notificationService;
