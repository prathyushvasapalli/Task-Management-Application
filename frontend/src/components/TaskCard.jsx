import React from 'react';
import { Calendar, Trash2, Edit3, ArrowRight, ArrowLeft } from 'lucide-react';

export const TaskCard = ({ task, onEdit, onDelete, onUpdateStatus }) => {
  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return 'priority-medium';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'todo': return 'To Do';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      default: return 'To Do';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'No due date';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isOverdue = (dateStr, status) => {
    if (!dateStr || status === 'completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateStr);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  return (
    <div className={`task-card glass hover-lift ${isOverdue(task.due_date, task.status) ? 'overdue-border' : ''}`}>
      <div className="task-card-header">
        <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
          {task.priority}
        </span>
        <span className="task-category">{task.category}</span>
      </div>

      <div className="task-card-body">
        <h4 className={`task-title ${task.status === 'completed' ? 'completed-text' : ''}`}>{task.title}</h4>
        <p className="task-desc">{task.description || 'No description provided.'}</p>
      </div>

      <div className="task-card-footer">
        <div className={`task-due-date ${isOverdue(task.due_date, task.status) ? 'overdue-text' : ''}`}>
          <Calendar size={14} />
          <span>{formatDate(task.due_date)}</span>
        </div>

        <div className="task-actions">
          {onUpdateStatus && task.status !== 'todo' && (
            <button
              onClick={() => onUpdateStatus(task.id, task.status === 'completed' ? 'in_progress' : 'todo')}
              className="action-btn"
              title="Move Back"
            >
              <ArrowLeft size={16} />
            </button>
          )}

          <button onClick={() => onEdit(task)} className="action-btn edit" title="Edit Task">
            <Edit3 size={16} />
          </button>

          <button onClick={() => onDelete(task.id)} className="action-btn delete" title="Delete Task">
            <Trash2 size={16} />
          </button>

          {onUpdateStatus && task.status !== 'completed' && (
            <button
              onClick={() => onUpdateStatus(task.id, task.status === 'todo' ? 'in_progress' : 'completed')}
              className="action-btn promote"
              title="Promote Status"
            >
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
