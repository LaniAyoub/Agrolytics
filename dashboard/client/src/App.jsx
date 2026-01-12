import { useState } from 'react';
import { Container, Spinner } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './agropulse-theme.css';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FieldMap from './components/FieldMap';
import Analytics from './components/Analytics';
import AlertManagement from './components/AlertManagement';
import { AuthProvider, useAuth } from './context/AuthContext';
import MyFarm from './components/MyFarm';
import Login from './components/Login';
import Register from './components/Register';

// Main App Content
function AppContent() {
  const [activeView, setActiveView] = useState('overview');
  const [showLogin, setShowLogin] = useState(true);
  
  // Get auth state from context
  const { user, loading, isAuthenticated, logout } = useAuth();

  console.log('📱 App.jsx State:', { 
    activeView, 
    loading, 
    isAuthenticated, 
    user: user ? user.name : 'null',
    showLogin 
  });

  // Show loading spinner while checking authentication
  if (loading) {
    console.log('⏳ Showing loading spinner...');
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="success" />
      </div>
    );
  }

  // Show login/register if not authenticated
  if (!isAuthenticated) {
    console.log('🔓 Not authenticated, showing login/register');
    return showLogin ? (
      <Login onSwitchToRegister={() => setShowLogin(false)} />
    ) : (
      <Register onSwitchToLogin={() => setShowLogin(true)} />
    );
  }

  console.log('🔒 Authenticated, showing dashboard');

  // Render main dashboard
  const renderView = () => {
    switch (activeView) {
      case 'myFarm':
        return MyFarm ? <MyFarm /> : <Dashboard />;
      case 'overview':
        return <Dashboard />;
      case 'map':
        return <FieldMap />;
      case 'analytics':
        return <Analytics />;
      case 'alerts':
        return <AlertManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="d-flex">
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        user={user} 
        onLogout={logout}
        hasAuth={true}
      />
      <div style={{ flex: 1 }}>
        {renderView()}
      </div>
    </div>
  );
}

// Main App
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
