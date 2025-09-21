import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { AuthContext } from './context/AuthContext';

import Header from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import QuestionDetails from './pages/student/QuestionDetails';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPanel from './pages/admin/AdminPanel';
import CreateQuestion from './pages/admin/CreateQuestion';
import ManageQuestions from './pages/admin/ManageQuestions';
import AdminAnalytics from './pages/admin/AdminAnalytics';
// import QuestionsList from "./pages/admin/GetAllQuestion";

// AlphaAdmin Pages
import AlphaAdminDashboard from './pages/alphaAdmin/AlphaAdminDashboard';
import ManageSubjects from './pages/alphaAdmin/Subject';
import ManageChapters from './pages/alphaAdmin/Chapter';
import ManageTopics from './pages/alphaAdmin/Topic';
// import ManageAlphaAdminQuestions from './pages/alphaAdmin/ManageQuestions'; // Assuming separate questions for alphaadmin
// import AlphaAdminAnalytics from './pages/alphaAdmin/AlphaAdminAnalytics';

import './global.css';

// Flexible PrivateRoute to accept single role or array of roles
const PrivateRoute = ({ children, roles }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;

  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  if (!allowedRoles.includes(user.role)) return <Navigate to="/login" />;

  return children;
};

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route
          path="/student/dashboard"
          element={
            <PrivateRoute roles="student">
              <StudentDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/student/question/:id"
          element={
            <PrivateRoute roles="student">
              <QuestionDetails />
            </PrivateRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute roles="admin">
              <AdminDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/panel"
          element={
            <PrivateRoute roles="admin">
              <AdminPanel />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/create-question"
          element={
            <PrivateRoute roles="admin">
              <CreateQuestion />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/manage-questions"
          element={
            <PrivateRoute roles="admin">
              <ManageQuestions />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <PrivateRoute roles="admin">
              <AdminAnalytics />
            </PrivateRoute>
          }
        />
        {/* <Route
          path="/admin/preview-questions"
          element={
            <PrivateRoute roles="admin">
              <QuestionsList />
            </PrivateRoute>
          }
        /> */}

        {/* AlphaAdmin Routes */}
        <Route
          path="/alphaadmin/dashboard"
          element={
            <PrivateRoute roles="alphaadmin">
              <AlphaAdminDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/alphaadmin/subjects"
          element={
            <PrivateRoute roles="alphaadmin">
              <ManageSubjects />
            </PrivateRoute>
          }
        />
        <Route
          path="/alphaadmin/chapters"
          element={
            <PrivateRoute roles="alphaadmin">
              <ManageChapters />
            </PrivateRoute>
          }
        />
        <Route
          path="/alphaadmin/topics"
          element={
            <PrivateRoute roles="alphaadmin">
              <ManageTopics />
            </PrivateRoute>
          }
        />
        {/* <Route
          path="/alphaadmin/manage-questions"
          element={
            <PrivateRoute roles="alphaadmin">
              <ManageAlphaAdminQuestions />
            </PrivateRoute>
          }
        /> */}
        {/* <Route
          path="/alphaadmin/analytics"
          element={
            <PrivateRoute roles="alphaadmin">
              <AlphaAdminAnalytics />
            </PrivateRoute>
          }
        /> */}

        {/* 404 Fallback */}
        <Route
          path="*"
          element={
            <div className="not-found" style={{ padding: '2rem', textAlign: 'center' }}>
              <h1>404 - Page Not Found</h1>
            </div>
          }
        />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
