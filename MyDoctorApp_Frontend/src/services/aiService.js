import api from './api';

/**
 * All AI API calls go through the backend — never directly to OpenAI.
 * The existing api.js axios instance handles JWT attachment and 401 redirect.
 */
const aiService = {

  /**
   * Send a message to the smart booking assistant.
   * @param {string} message - The user's natural language message
   * @param {number|null} conversationId - null to start a new conversation
   * @param {string|null} mode - 'BOOKING' | 'TRIAGE' | null (backend auto-detects)
   * @returns {Promise<AiChatResponse>}
   */
  chat: async (message, conversationId = null, mode = null) => {
    const payload = { message };
    if (conversationId) payload.conversationId = conversationId;
    if (mode) payload.mode = mode;

    const res = await api.post('/ai/chat', payload);
    return res.data;
  },

  /**
   * Send symptom description for triage and specialty suggestion.
   * @param {string} symptoms
   * @param {number|null} conversationId
   * @returns {Promise<AiChatResponse>}
   */
  triage: async (symptoms, conversationId = null) => {
    const payload = { message: symptoms };
    if (conversationId) payload.conversationId = conversationId;

    const res = await api.post('/ai/triage', payload);
    return res.data;
  },

  /**
   * Confirm a booking draft → creates a real appointment.
   * @param {number} draftId
   * @returns {Promise<Appointment>}
   */
  confirmBooking: async (draftId) => {
    const res = await api.post('/ai/booking/confirm', { draftId });
    return res.data;
  },

  /**
   * Get all past AI conversations for the current patient.
   * @returns {Promise<ConversationSummaryDto[]>}
   */
  getHistory: async () => {
    const res = await api.get('/ai/history');
    return res.data || [];
  },

  /**
   * Get all messages in a specific conversation.
   * @param {number} conversationId
   * @returns {Promise<AiMessage[]>}
   */
  getConversation: async (conversationId) => {
    const res = await api.get(`/ai/conversations/${conversationId}`);
    return res.data || [];
  },

  /**
   * Direct doctor search (without going through AI).
   * @param {{ specialty?: string, location?: string, doctorName?: string }} params
   * @returns {Promise<AiDoctorDto[]>}
   */
  searchDoctors: async (params) => {
    const res = await api.post('/ai/actions/search-doctors', params);
    return res.data || [];
  },

  /**
   * Get available slots for a specific doctor.
   * @param {number} doctorId
   * @param {string|null} preferredDate - ISO-8601
   * @returns {Promise<AiSlotDto[]>}
   */
  getSlots: async (doctorId, preferredDate = null) => {
    const payload = { doctorId };
    if (preferredDate) payload.preferredDate = preferredDate;

    const res = await api.post('/ai/actions/get-slots', payload);
    return res.data || [];
  },

  /**
   * Create a booking draft for explicit slot selection (without AI).
   * @param {number} doctorId
   * @param {string} preferredDate - ISO-8601
   * @param {string|null} preferredTime - HH:mm
   * @param {number|null} conversationId
   * @returns {Promise<AiChatResponse>}
   */
  createDraft: async (doctorId, preferredDate, preferredTime = null, conversationId = null) => {
    const payload = { doctorId, preferredDate };
    if (preferredTime) payload.preferredTime = preferredTime;
    if (conversationId) payload.conversationId = conversationId;

    const res = await api.post('/ai/actions/create-booking-draft', payload);
    return res.data;
  },
};

export default aiService;
