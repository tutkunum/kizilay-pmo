import React from 'react';
import { ClipboardList, BarChart3, Calendar, Link, AlertTriangle, AlertCircle } from 'lucide-react';

export const EmptyState = ({ type, message }) => {
  const icons = {
    activities: <ClipboardList size={32} />,
    table: <BarChart3 size={32} />,
    gantt: <Calendar size={32} />,
    dependencies: <Link size={32} />,
    warning: <AlertTriangle size={16} />,
    error: <AlertCircle size={16} />
  };

  return (
    <div className="empty">
      <div className="empty-icon">
        {icons[type] || <ClipboardList size={32} />}
      </div>
      <div className="empty-text">
        {message}
      </div>
    </div>
  );
};

export const Alert = ({ type, children, style = {} }) => {
  const alertTypes = {
    warn: 'alert alert-warn',
    danger: 'alert alert-danger',
    info: 'alert alert-info'
  };

  return (
    <div className={alertTypes[type] || 'alert'} style={style}>
      {children}
    </div>
  );
};
