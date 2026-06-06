import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

/**
 * Standard layout wrapper for authenticated routes.
 * Provides sidebar navigation panel and sticky profile navbar.
 */
const DashboardLayout = () => {
  return (
    <div className="dashboard-layout">
      {/* Sidebar navigation */}
      <Sidebar />
      
      {/* Main core content area */}
      <div className="main-wrapper">
        <Navbar />
        <main className="content-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
