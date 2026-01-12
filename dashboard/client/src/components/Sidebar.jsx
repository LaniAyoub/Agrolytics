import React from 'react';
import { Home, Map, BarChart3, AlertTriangle, Tractor, LogOut, User } from 'lucide-react';
import { Badge, Button } from 'react-bootstrap';

const Sidebar = ({ activeView, setActiveView, user, onLogout, hasAuth = false }) => {
  // Show "My Farm" only for authenticated farmers (not admins)
  const showMyFarm = hasAuth && user && user.role === 'farmer';
  // Hide "Overview" for farmers (they should use My Farm instead)
  const showOverview = !showMyFarm;
  
  const navItems = [
    ...(showMyFarm ? [{ id: 'myFarm', label: 'My Farm', icon: Tractor }] : []),
    ...(showOverview ? [{ id: 'overview', label: 'Overview', icon: Home }] : []),
    { id: 'map', label: 'Field Map', icon: Map },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <span>🌱</span>
        <span>Agrolytics</span>
      </div>

      {/* User Info */}
      {user && (
        <div className="px-3 py-3 border-bottom" style={{ background: '#f8f9fa' }}>
          <div className="d-flex align-items-center mb-2">
            <div 
              className={`rounded-circle ${user.role === 'admin' ? 'bg-danger' : 'bg-success'} text-white d-flex align-items-center justify-content-center me-2`}
              style={{ width: '40px', height: '40px', fontSize: '18px' }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-grow-1" style={{ minWidth: 0 }}>
              <div className="d-flex align-items-center gap-1">
                <div className="fw-semibold text-truncate" style={{ fontSize: '14px' }}>
                  {user.name}
                </div>
                {user.role === 'admin' && (
                  <Badge bg="danger" style={{ fontSize: '9px' }}>ADMIN</Badge>
                )}
              </div>
              <div className="text-muted small text-truncate">
                📍 {user.city || 'All Cities'}
              </div>
            </div>
          </div>
        </div>
      )}

      <ul className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id} className="sidebar-nav-item">
              <a
                href="#"
                className={`sidebar-nav-link ${activeView === item.id ? 'active' : ''} ${item.highlight ? 'text-success fw-semibold' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveView(item.id);
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
                {item.highlight && (
                  <Badge bg="success" className="ms-auto" style={{ fontSize: '10px' }}>
                    NEW
                  </Badge>
                )}
              </a>
            </li>
          );
        })}
      </ul>

      {/* Logout Button - only show if user is authenticated */}
      {user && onLogout && (
        <div className="px-3 py-3 mt-auto">
          <Button
            variant="danger"
            size="sm"
            className="w-100 d-flex align-items-center justify-content-center"
            onClick={onLogout}
            style={{
              background: 'linear-gradient(135deg, #dc3545, #c82333)',
              border: 'none',
              borderRadius: '12px',
              padding: '10px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: '0 2px 8px rgba(220, 53, 69, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(220, 53, 69, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(220, 53, 69, 0.3)';
            }}
          >
            <LogOut size={18} className="me-2" />
            Logout
          </Button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
