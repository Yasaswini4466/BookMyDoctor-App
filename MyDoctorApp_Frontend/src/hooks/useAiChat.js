import { useState, useCallback, useRef } from 'react';
import aiService from '../services/aiService';
import toast from 'react-hot-toast';

/**
 * Custom hook that manages the full AI assistant state.
 * This is the single source of truth for the chat drawer — keeps components clean.
 *
 * @returns {object} state and action handlers
 */
export function useAiChat() {
  // ── Drawer ──────────────────────────────────────────────────────────────────
  const [isOpen,       setIsOpen]       = useState(false);

  // ── Conversation ─────────────────────────────────────────────────────────────
  const [conversationId, setConversationId] = useState(null);
  const [messages,        setMessages]      = useState([]);
  const [history,         setHistory]       = useState([]);  // conversation list

  // ── Loading / Error ──────────────────────────────────────────────────────────
  const [isTyping,  setIsTyping]  = useState(false);
  const [error,     setError]     = useState(null);

  // ── Draft confirmation ───────────────────────────────────────────────────────
  const [pendingDraftId,   setPendingDraftId]   = useState(null);
  const [isConfirming,     setIsConfirming]     = useState(false);

  // ── Input ────────────────────────────────────────────────────────────────────
  const [inputValue, setInputValue] = useState('');

  const bottomRef = useRef(null);

  // ── Open / Close ─────────────────────────────────────────────────────────────
  const openAssistant = useCallback(async () => {
    setIsOpen(true);
    setError(null);
    if (messages.length === 0) {
      await loadHistory();
    }
  }, [messages.length]);

  const closeAssistant = useCallback(() => {
    setIsOpen(false);
  }, []);

  // ── Load history list ─────────────────────────────────────────────────────────
  const loadHistory = useCallback(async () => {
    try {
      const list = await aiService.getHistory();
      setHistory(list);
    } catch (e) {
      // history loading failure is non-critical
    }
  }, []);

  // ── Load a specific conversation ──────────────────────────────────────────────
  const loadConversation = useCallback(async (convId) => {
    try {
      setIsTyping(true);
      const msgs = await aiService.getConversation(convId);
      setConversationId(convId);
      // Convert backend AiMessage[] to our local format
      setMessages(msgs.map(m => ({
        id:       m.messageId,
        role:     m.role === 'USER' ? 'user' : 'assistant',
        content:  m.content,
        data:     m.structuredData ? JSON.parse(m.structuredData) : null,
        ts:       m.createdAt,
      })));
    } catch (e) {
      setError('Failed to load conversation. Please try again.');
    } finally {
      setIsTyping(false);
    }
  }, []);

  const startNewConversation = useCallback(() => {
    setConversationId(null);
    setMessages([]);
    setPendingDraftId(null);
    setError(null);
  }, []);

  // ── Send message ──────────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text, mode = null) => {
    if (!text?.trim() || isTyping) return;

    const userMsg = {
      id:    Date.now(),
      role:  'user',
      content: text.trim(),
      ts:    new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);
    setError(null);

    try {
      const apiCall = mode === 'TRIAGE'
        ? aiService.triage(text.trim(), conversationId)
        : aiService.chat(text.trim(), conversationId, mode);

      const response = await apiCall;

      if (!conversationId && response.conversationId) {
        setConversationId(response.conversationId);
      }

      const assistantMsg = {
        id:      Date.now() + 1,
        role:    'assistant',
        content: response.replyText,
        data:    response,
        ts:      new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);

      // Track pending draft
      if (response.draftId) {
        setPendingDraftId(response.draftId);
      }

      // Scroll to bottom
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

    } catch (e) {
      setError('AI assistant is unavailable right now. Please try again.');
      const errMsg = {
        id:      Date.now() + 2,
        role:    'assistant',
        content: 'Sorry, I encountered an issue. Please try again.',
        isError: true,
        ts:      new Date().toISOString(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  }, [conversationId, isTyping]);

  // Send a quick chip message (pre-canned intent)
  const sendQuickMessage = useCallback((text, mode = null) => {
    setInputValue(text);
    sendMessage(text, mode);
  }, [sendMessage]);

  // ── Confirm booking ───────────────────────────────────────────────────────────
  const confirmBooking = useCallback(async (draftId) => {
    setIsConfirming(true);
    try {
      await aiService.confirmBooking(draftId);
      toast.success('Appointment confirmed! Status: Pending doctor approval.');
      setPendingDraftId(null);

      const confirmMsg = {
        id:      Date.now(),
        role:    'assistant',
        content: '✅ Your appointment has been booked successfully! It is currently pending doctor approval. You can view it in My Appointments.',
        ts:      new Date().toISOString(),
      };
      setMessages(prev => [...prev, confirmMsg]);

    } catch (e) {
      const msg = e?.response?.data?.message || 'Failed to confirm booking. Please try again.';
      toast.error(msg);
    } finally {
      setIsConfirming(false);
    }
  }, []);

  // ── Slot selection ────────────────────────────────────────────────────────────
  const selectSlot = useCallback(async (slot) => {
    try {
      const draftResponse = await aiService.createDraft(
        slot.doctorId,
        slot.date,
        slot.startTime,
        conversationId,
      );
      setPendingDraftId(draftResponse.draftId);

      const msg = {
        id:      Date.now(),
        role:    'assistant',
        content: `I've selected ${slot.doctorName} on ${slot.date} at ${slot.startTime}. Please confirm to complete your booking.`,
        data:    draftResponse,
        ts:      new Date().toISOString(),
      };
      setMessages(prev => [...prev, msg]);
    } catch (e) {
      toast.error('Failed to select slot. Please try again.');
    }
  }, [conversationId]);

  // ── Book directly from a doctor card ─────────────────────────────────────────
  const bookDoctor = useCallback((doctor) => {
    const text = `Book an appointment with Dr. ${doctor.doctorName}`;
    sendMessage(text);
  }, [sendMessage]);

  // ── Retry last message ────────────────────────────────────────────────────────
  const retryLast = useCallback(() => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user');
    if (lastUser) {
      sendMessage(lastUser.content);
    }
  }, [messages, sendMessage]);

  return {
    // State
    isOpen,
    conversationId,
    messages,
    history,
    isTyping,
    error,
    pendingDraftId,
    isConfirming,
    inputValue,
    bottomRef,

    // Actions
    setInputValue,
    openAssistant,
    closeAssistant,
    sendMessage,
    sendQuickMessage,
    confirmBooking,
    selectSlot,
    bookDoctor,
    retryLast,
    loadConversation,
    startNewConversation,
    loadHistory,
  };
}
