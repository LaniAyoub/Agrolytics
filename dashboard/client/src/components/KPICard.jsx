import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const KPICard = ({ title, value, unit, trend, status = 'normal', icon }) => {
  const getTrendIcon = () => {
    if (trend > 0) return <TrendingUp size={16} className="trend-up" />;
    if (trend < 0) return <TrendingDown size={16} className="trend-down" />;
    return <Minus size={16} />;
  };

  const getTrendText = () => {
    if (trend === 0) return 'No change';
    const direction = trend > 0 ? 'increase' : 'decrease';
    return `${Math.abs(trend)}% ${direction}`;
  };

  return (
    <div className={`kpi-card ${status}`}>
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div className="kpi-label">{title}</div>
        {icon && <div style={{ color: 'var(--primary)' }}>{icon}</div>}
      </div>
      
      <div className="kpi-value">
        {value}
        {unit && <span style={{ fontSize: '1.5rem', marginLeft: '0.25rem' }}>{unit}</span>}
      </div>
      
      {trend !== undefined && (
        <div className="kpi-trend">
          {getTrendIcon()}
          <span>{getTrendText()}</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
