import React from 'react';
import { CheckCircle2, PlayCircle, ClipboardList, AlertTriangle } from 'lucide-react';

export const StatsSummary = ({ tasks }) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const todo = tasks.filter(t => t.status === 'todo').length;

  const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;
  const completedPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const inProgressPercentage = total > 0 ? Math.round((inProgress / total) * 100) : 0;

  return (
    <div className="stats-summary-grid">
      {/* Total Card */}
      <div className="stat-card glass hover-lift">
        <div className="stat-icon-wrapper blue">
          <ClipboardList size={24} />
        </div>
        <div className="stat-info">
          <h3>Total Tasks</h3>
          <p className="stat-number">{total}</p>
        </div>
        <div className="stat-detail">
          <span>{todo} awaiting start</span>
        </div>
      </div>

      {/* In Progress Card */}
      <div className="stat-card glass hover-lift">
        <div className="stat-icon-wrapper orange">
          <PlayCircle size={24} />
        </div>
        <div className="stat-info">
          <h3>Active Progress</h3>
          <p className="stat-number">{inProgress}</p>
        </div>
        <div className="stat-progress-bar-container">
          <div className="stat-progress-label">{inProgressPercentage}% of total</div>
          <div className="stat-progress-track">
            <div className="stat-progress-fill orange" style={{ width: `${inProgressPercentage}%` }}></div>
          </div>
        </div>
      </div>

      {/* Completed Card */}
      <div className="stat-card glass hover-lift">
        <div className="stat-icon-wrapper green">
          <CheckCircle2 size={24} />
        </div>
        <div className="stat-info">
          <h3>Completed</h3>
          <p className="stat-number">{completed}</p>
        </div>
        <div className="stat-progress-bar-container">
          <div className="stat-progress-label">{completedPercentage}% success rate</div>
          <div className="stat-progress-track">
            <div className="stat-progress-fill green" style={{ width: `${completedPercentage}%` }}></div>
          </div>
        </div>
      </div>

      {/* Critical Tasks Card */}
      <div className="stat-card glass hover-lift">
        <div className="stat-icon-wrapper red">
          <AlertTriangle size={24} />
        </div>
        <div className="stat-info">
          <h3>High Priority</h3>
          <p className="stat-number">{highPriority}</p>
        </div>
        <div className="stat-detail">
          <span className={highPriority > 0 ? 'text-red animate-pulse' : 'text-muted'}>
            {highPriority > 0 ? 'Requires immediate action' : 'No urgent tasks pending'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatsSummary;
