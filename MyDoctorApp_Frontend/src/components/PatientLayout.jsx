import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FiGrid, FiCalendar, FiList, FiUsers, FiMessageSquare, FiUser } from 'react-icons/fi';
import Sidebar from './Sidebar';
import DashboardNavbar from './DashboardNavbar';
import AIAssistantDrawer from './ai/AIAssistantDrawer';
import { useAiChat } from '../hooks/useAiChat';

// Defined here (not imported from router) to avoid circular dependency
const patientSidebarItems = [
  { path: '/patient/dashboard',        label: 'Dashboard',        icon: <FiGrid /> },
  { path: '/patient/book-appointment', label: 'Book Appointment', icon: <FiCalendar /> },
  { path: '/patient/my-appointments',  label: 'My Appointments',  icon: <FiList /> },
  { path: '/patient/doctors',          label: 'Doctors',          icon: <FiUsers /> },
  { path: '/patient/feedback',         label: 'Feedback',         icon: <FiMessageSquare /> },
  { path: '/patient/profile',          label: 'Profile',          icon: <FiUser /> },
];

/**
 * Patient-specific layout wrapper.
 * Adds the AI assistant (drawer + navbar button) to the patient shell only.
 * The AIAssistantDrawer is rendered here (position:fixed) so it never
 * affects the page content layout — no sliding, no scroll issues.
 */
export default function PatientLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const ai = useAiChat();

  const handleViewSlots = (doctor) => {
    ai.sendMessage(`Show me available slots for Dr. ${doctor.doctorName}`);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        items={patientSidebarItems}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <DashboardNavbar
          title="Patient Panel"
          onMenuClick={() => setSidebarOpen(true)}
          onAiClick={ai.openAssistant}
        />
        <main className="dashboard-content animate-fade-in">
          <Outlet />
        </main>
      </div>

      {/* AI Drawer — position:fixed, zero layout impact */}
      <AIAssistantDrawer
        isOpen={ai.isOpen}
        onClose={ai.closeAssistant}
        messages={ai.messages}
        isTyping={ai.isTyping}
        error={ai.error}
        inputValue={ai.inputValue}
        pendingDraftId={ai.pendingDraftId}
        isConfirming={ai.isConfirming}
        conversationId={ai.conversationId}
        history={ai.history}
        bottomRef={ai.bottomRef}
        onInputChange={ai.setInputValue}
        onSend={ai.sendMessage}
        onQuickChip={ai.sendQuickMessage}
        onBookDoctor={ai.bookDoctor}
        onViewSlots={handleViewSlots}
        onSelectSlot={ai.selectSlot}
        onConfirm={ai.confirmBooking}
        onRetry={ai.retryLast}
        onNewConversation={ai.startNewConversation}
        onLoadConversation={ai.loadConversation}
      />
    </div>
  );
}
