import React from 'react';
import { Card } from 'react-bootstrap';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';

const AlertsPanel = ({ alerts }) => {
  const getAlertIcon = (severity) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return <AlertCircle size={20} color="#D32F2F" />;
      case 'medium':
        return <AlertTriangle size={20} color="#FFA000" />;
      default:
        return <Info size={20} color="#2E7D32" />;
    }
  };

  const getAlertClass = (severity) => {
    if (severity === 'critical' || severity === 'high') return 'danger';
    if (severity === 'medium') return 'warning';
    return '';
  };

  return (
    <Card className="mb-4">
      <Card.Header>
        <h5 className="mb-0">Active Alerts</h5>
      </Card.Header>
      <Card.Body>
        {alerts && alerts.length > 0 ? (
          alerts.map((alert, index) => (
            <div key={index} className={`alert-item ${getAlertClass(alert.severity)}`}>
              <div className="alert-title">
                {getAlertIcon(alert.severity)}
                <span>{alert.title}</span>
                {alert.severity && (
                  <span className={`badge badge-${getAlertClass(alert.severity) || 'success'} ms-auto`}>
                    {alert.severity.toUpperCase()}
                  </span>
                )}
              </div>
              <div className="alert-message">{alert.message}</div>
              {alert.location && (
                <div className="text-muted small mt-2">
                  📍 {alert.location}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-muted py-4">
            <Info size={48} className="mb-3 opacity-50" />
            <p>No active alerts</p>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default AlertsPanel;
