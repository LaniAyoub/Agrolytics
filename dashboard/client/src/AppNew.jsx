import { useState, useEffect, lazy, Suspense, useMemo } from 'react';
import { Container, Spinner } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './agropulse-theme.css';
import Sidebar from './components/Sidebar';
import FieldMap from './components/FieldMap';
import Analytics from './components/Analytics';
import AlertManagement from './components/AlertManagement';
import { AuthProvider, useAuth } from './context/AuthContext';
import MyFarm from './components/MyFarm';
import Login from './components/Login';
import Register from './components/Register';

// Lazy load Dashboard only when needed (not for farmers)
const Dashboard = lazy(() => import('./components/Dashboard'));

// Main App Content
function AppContent() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(true);
  const [manualView, setManualView] = useState(null); // Only for manual navigation
  
  // Compute default view based on user role - this is the SOURCE OF TRUTH
  const defaultView = useMemo(() => {
    if (!user) return null;
    const view = user.role === 'farmer' ? 'myFarm' : 'overview';
    console.log(`🎯 Default view for ${user.name} (${user.role}): ${view}`);
    return view;
  }, [user]);
  
  // Active view is ALWAYS defaultView unless manually changed
  const activeView = manualView !== null ? manualView : defaultView;
  
  // Reset manual view when user changes (login/logout)
  useEffect(() => {
    if (manualView !== null) {
      console.log(`👤 User changed → Resetting manual view`);
      setManualView(null);
    }
  }, [user]);

  console.log('📱 App.jsx State:', { 
    VERSION: 'v3.0-FINAL-FIX',
    defaultView,
    manualView,
    activeView,
    userLoaded: user ? 'YES' : 'NO',
    loading, 
    isAuthenticated, 
    userRole: user ? user.role : 'null',
    userName: user ? user.name : 'null',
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

  // Wait for activeView to be initialized before rendering
  if (!activeView) {
    console.log('⏳ Waiting for activeView to be set... activeView:', activeView);
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" variant="success" />
      </div>
    );
  }

  console.log('✅ Rendering view:', activeView, 'for user role:', user?.role);

  // Render main dashboard with STRICT role-based access control
  const renderView = () => {
    console.log('🔍 renderView called:', { activeView, userRole: user?.role });
    
    // ULTIMATE FIX: Check user role FIRST - Farmers NEVER see Dashboard
    if (user && user.role === 'farmer') {
      // If somehow activeView is 'overview', force MyFarm render immediately
      if (activeView === 'overview') {
        console.log('🚫 CRITICAL: Farmer has activeView=overview - FORCING MyFarm render');
        return <MyFarm />;
      }
      
      // Handle null activeView for farmers
      if (!activeView) {
        console.log('⚠️ activeView is null for farmer - rendering MyFarm');
        return <MyFarm />;
      }
    }
    
    // Prevent admins from accessing myFarm  
    if (user && user.role === 'admin' && activeView === 'myFarm') {
      console.log('🚫 BLOCKED: Admin cannot access myFarm - showing Dashboard');
      return (
        <Suspense fallback={<Spinner animation="border" variant="success" />}>
          <Dashboard />
        </Suspense>
      );
    }
    
    switch (activeView) {
      case 'myFarm':
        console.log('✅ Rendering MyFarm');
        return <MyFarm />;
      case 'overview':
        console.log('✅ Rendering Dashboard');
        return (
          <Suspense fallback={<Spinner animation="border" variant="success" />}>
            <Dashboard />
          </Suspense>
        );
      case 'map':
        return <FieldMap />;
      case 'analytics':
        return <Analytics />;
      case 'alerts':
        return <AlertManagement />;
      default:
        // Fallback to role-based default
        console.log('⚠️ Default case - using role-based fallback');
        if (user?.role === 'farmer') {
          return <MyFarm />;
        }
        return (
          <Suspense fallback={<Spinner animation="border" variant="success" />}>
            <Dashboard />
          </Suspense>
        );
    }
  };

  return (
    <div className="d-flex">
      <Sidebar 
        activeView={activeView} 
        setActiveView={setManualView} // Use setManualView for navigation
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
