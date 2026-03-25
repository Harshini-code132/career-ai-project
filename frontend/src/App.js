import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import ResumeBuilderPage from './pages/ResumeBuilderPage';
import CareerRoadmapPage from './pages/CareerRoadmapPage';
import InterviewPrepPage from './pages/InterviewPrepPage';

function App() {
  return (
    <Router>
      <div className="app">
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/resume-builder" element={<ResumeBuilderPage />} />
            <Route path="/career-roadmap" element={<CareerRoadmapPage />} />
            <Route path="/interview-prep" element={<InterviewPrepPage />} />
          </Routes>
        </Layout>
        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </div>
    </Router>
  );
}

export default App;
