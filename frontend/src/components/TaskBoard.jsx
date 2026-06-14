import React from 'react';
import TaskCard from './TaskCard';
import { Kanban, List, ClipboardCheck } from 'lucide-react';

export const TaskBoard = ({ tasks, viewType, onEdit, onDelete, onUpdateStatus }) => {
  const columns = [
    { id: 'todo', title: 'To Do', color: 'blue' },
    { id: 'in_progress', title: 'In Progress', color: 'orange' },
    { id: 'completed', title: 'Completed', color: 'green' }
  ];

  if (viewType === 'list') {
    return (
      <div className="list-view-container glass">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <ClipboardCheck size={48} className="text-muted" />
            <p>No tasks found matching your filters.</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map(task => (
              <div key={task.id} className="list-item-wrapper">
                <TaskCard
                  task={task}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onUpdateStatus={onUpdateStatus}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Kanban view
  return (
    <div className="kanban-board-grid">
      {columns.map(column => {
        const columnTasks = tasks.filter(t => t.status === column.id);

        return (
          <div key={column.id} className="kanban-column glass">
            <div className="column-header">
              <div className="column-title-wrapper">
                <span className={`column-indicator ${column.color}`}></span>
                <h3>{column.title}</h3>
              </div>
              <span className="column-count">{columnTasks.length}</span>
            </div>

            <div className="column-body">
              {columnTasks.length === 0 ? (
                <div className="column-empty-state">
                  <p>No tasks here</p>
                </div>
              ) : (
                columnTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onUpdateStatus={onUpdateStatus}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaskBoard;
