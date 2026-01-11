/**
 * BuildingWithHushh Main Entry Point
 * Handles internal routing for the BWH product
 * 
 * NOTE: Auth is DISABLED for now (friction-free access)
 * Landing page with sign-in is at /buildingwithhushh/login
 * Default route goes directly to Dashboard
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage, DashboardPage, EditorPage } from '../presentation/pages';

const BuildingWithHushhApp: React.FC = () => {
  return (
    <Routes>
      {/* Default: Dashboard (no auth required) */}
      <Route index element={<DashboardPage />} />
      
      {/* Landing/Login page (available at /buildingwithhushh/login) */}
      <Route path="login" element={<LandingPage />} />
      
      {/* Dashboard also accessible at /dashboard */}
      <Route path="dashboard" element={<DashboardPage />} />
      
      {/* Editor - Main AI Website Builder Canvas */}
      <Route path="editor" element={<EditorPage />} />
      <Route path="editor/:projectId" element={<EditorPage />} />
      
      {/* Preview (future) */}
      <Route path="preview" element={<EditorPage />} />
      
      {/* Catch all - redirect to dashboard */}
      <Route path="*" element={<Navigate to="/buildingwithhushh" replace />} />
    </Routes>
  );
};

export default BuildingWithHushhApp;
