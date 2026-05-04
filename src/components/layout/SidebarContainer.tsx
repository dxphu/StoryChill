import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function SidebarContainer() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Basic active tab logic
  let activeTab = 'home';
  if (location.pathname.startsWith('/admin')) activeTab = 'admin';
  else if (location.pathname === '/') activeTab = 'home';
  
  const handleTabChange = (tab: string) => {
    if (tab === 'home') navigate('/');
    else if (tab === 'admin') navigate('/admin');
  };

  return <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />;
}
