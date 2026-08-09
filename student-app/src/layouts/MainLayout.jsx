import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AppShell from '../components/AppShell';

export default function MainLayout() {
  const location = useLocation();

  // Hide bottom navigation on mark attendance flow for focused immersive scanner experience
  const hideBottomNavRoutes = ['/attendance/mark', '/login'];
  const showBottomNav = !hideBottomNavRoutes.includes(location.pathname);

  return (
    <AppShell showBottomNav={showBottomNav}>
      <Outlet />
    </AppShell>
  );
}
