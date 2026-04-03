import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

export default function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="d-flex min-vh-100">
      <Sidebar collapsed={sidebarCollapsed} />
      <div className={`flex-grow-1 d-flex flex-column ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
        <TopNav onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)} />
        <main className="flex-grow-1 p-3 p-md-4 bg-light overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
