import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';


// 1. Import all your pages and components
// DOUBLE CHECK THESE PATHS: Update './pages/' or './components/' based on your actual folders
import LandingPage from './pages/LandingPage'; 
import AuthPages from './components/AuthPages';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import ActiveInterview from './pages/ActiveInterview';
import PerformanceReport from './pages/PerformanceReport';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"            element={<LandingPage />} />
        <Route path="/auth"        element={<AuthPages />} />
        <Route path="/onboarding"  element={<Onboarding />} />
        <Route path="/activeinterview" element={<ActiveInterview />} />
        <Route path="/dashboard"   element={<Dashboard />} />
        <Route path="/report"      element={<PerformanceReport />} />
        <Route path="/report/:interviewId" element={<PerformanceReport />} />
      </Routes>
    </Router>
  );
}

export default App;