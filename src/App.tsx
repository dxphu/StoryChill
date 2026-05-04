import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/layout/Header';
import SidebarContainer from './components/layout/SidebarContainer';
import Home from './pages/Home';
import StoryDetail from './pages/StoryDetail';
import ReadingPage from './pages/ReadingPage';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <SidebarContainer />
          <main className="flex-1 overflow-auto bg-[#F0F2F4]">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/:storySlug" element={<StoryDetail />} />
              <Route path="/:storySlug/:chapterNumber" element={<ReadingPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
