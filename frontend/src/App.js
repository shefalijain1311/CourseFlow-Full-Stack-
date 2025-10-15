import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import CourseCatalog from './components/CourseCatalog';
import Dashboard from './components/Dashboard';
import CourseDetails from './components/CourseDetails';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route 
          path="/" 
          element={user ? <Navigate to="/courses" /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/login" 
          element={!user ? <Login /> : <Navigate to="/courses" />} 
        />
        <Route 
          path="/register" 
          element={!user ? <Register /> : <Navigate to="/courses" />} 
        />
        <Route 
          path="/courses" 
          element={
            user ? (
              <>
                <Navbar />
                <CourseCatalog />
              </>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />
        <Route
          path="/courses/:id"
          element={
            user ? (
              <>
                <Navbar />
                <CourseDetails />
              </>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route 
          path="/dashboard" 
          element={
            user ? (
              <>
                <Navbar />
                <Dashboard />
              </>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;