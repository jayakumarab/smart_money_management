import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import { LogOut, Home, List } from 'lucide-react';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  if (!user) return null;

  const NavItem = ({ to, icon: Icon, label }) => (
    <Link to={to} className={`nav-link ${window.location.pathname === to ? 'active' : ''}`}>
      <Icon size={20} />
      <span className="nav-text">{label}</span>
    </Link>
  );

  return (
    <div className="sidebar">
      <div style={{ padding: '0 16px 40px' }}>
        <h1 className="text-gradient" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>BudgetBuddy</h1>
      </div>
      <div style={{ flex: 1 }}>
        <NavItem to="/" icon={Home} label="Dashboard" />
        <NavItem to="/transactions" icon={List} label="Transactions" />
      </div>
      <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>
        <button onClick={logout} className="nav-link" style={{ width: '100%', color: 'var(--danger)' }}>
          <LogOut size={20} />
          <span className="nav-text">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/transactions" element={<PrivateRoute><Transactions /></PrivateRoute>} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
