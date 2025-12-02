import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import RoleSelection from './pages/RoleSelection';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import CollegeDashboard from './pages/college/Dashboard';
import RecruiterDashboard from './pages/recruiter/Dashboard';
import StudentDashboard from './pages/student/Dashboard';
import SelectCompany from './pages/SelectCompany';
import SelectCollege from './pages/SelectCollege';

const PrivateRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

import Welcome from './pages/Welcome';

// ... imports

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-background text-text font-sans">
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/roles" element={<RoleSelection />} />
            <Route path="/select-company" element={<SelectCompany />} />
            <Route path="/select-college" element={<SelectCollege />} />
            <Route path="/login/:role" element={<Login />} />

            <Route path="/admin/*" element={
              <PrivateRoute role="ADMIN">
                <AdminDashboard />
              </PrivateRoute>
            } />

            <Route path="/college/*" element={
              <PrivateRoute role="COLLEGE">
                <CollegeDashboard />
              </PrivateRoute>
            } />

            <Route path="/recruiter/*" element={
              <PrivateRoute role="RECRUITER">
                <RecruiterDashboard />
              </PrivateRoute>
            } />

            <Route path="/student/*" element={
              <PrivateRoute role="STUDENT">
                <StudentDashboard />
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
