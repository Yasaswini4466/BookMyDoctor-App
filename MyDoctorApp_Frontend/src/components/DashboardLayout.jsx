import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import DashboardNavbar from './DashboardNavbar';

export default function DashboardLayout({ sidebarItems, pageTitle }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      <Sidebar
        items={sidebarItems}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="dashboard-main">
        <DashboardNavbar
          title={pageTitle}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="dashboard-content animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
