import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import StatsSummary from './StatsSummary';
import TaskBoard from './TaskBoard';
import TaskModal from './TaskModal';
import { LogOut, Sun, Moon, Search, PlusCircle, LayoutGrid, ListFilter } from 'lucide-react';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const { tasks, createTask, updateTask, deleteTask } = useTasks();

  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewType, setViewType] = useState('kanban'); // 'kanban' or 'list'
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Extract unique categories from tasks
  const uniqueCategories = ['all', ...new Set(tasks.map(t => t.category).filter(Boolean))];

  // Filtering Logic
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
    return matchesSearch && matchesPriority && matchesCategory;
  });

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (taskData) => {
    try {
      if (editingTask) {
        await updateTask(editingTask.id, taskData);
      } else {
        await createTask(taskData);
      }
      setIsModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      alert(err.message || 'Error processing request');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await updateTask(id, { status: newStatus });
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(id);
      } catch (err) {
        alert('Failed to delete task');
      }
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle('light-theme');
  };

  return (
    <div className={`dashboard-wrapper ${isDarkMode ? 'dark-theme' : 'light-theme'}`}>
      {/* Background Orbs */}
      <div className="blob-1"></div>
      <div className="blob-2"></div>
      <div className="blob-3"></div>

      {/* Navigation Header */}
      <header className="navbar glass">
        <div className="navbar-brand">
          <div className="nav-logo">
            <h2>Task<span>Flow</span></h2>
          </div>
        </div>

        <div className="navbar-actions">
          <span className="user-greeting">
            Welcome, <strong>{user?.username}</strong>
          </span>

          <button onClick={toggleTheme} className="theme-toggle-btn" title="Toggle Light/Dark Mode">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button onClick={logout} className="logout-btn" title="Log Out">
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-content">
        {/* Statistics Bar */}
        <StatsSummary tasks={tasks} />

        {/* Filters and Actions Bar */}
        <div className="controls-bar glass">
          <div className="search-box-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filters-group">
            <div className="filter-select">
              <label>Priority</label>
              <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="filter-select">
              <label>Category</label>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="all">All Categories</option>
                {uniqueCategories.filter(c => c !== 'all').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="view-and-actions">
            <div className="view-switcher">
              <button
                className={`view-btn ${viewType === 'kanban' ? 'active' : ''}`}
                onClick={() => setViewType('kanban')}
                title="Kanban Board View"
              >
                <LayoutGrid size={18} />
              </button>
              <button
                className={`view-btn ${viewType === 'list' ? 'active' : ''}`}
                onClick={() => setViewType('list')}
                title="List View"
              >
                <ListFilter size={18} />
              </button>
            </div>

            <button onClick={handleOpenAddModal} className="btn-primary add-task-btn">
              <PlusCircle size={18} />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Board / List */}
        <TaskBoard
          tasks={filteredTasks}
          viewType={viewType}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteTask}
          onUpdateStatus={handleUpdateStatus}
        />
      </main>

      {/* Task Creation/Editing Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleModalSubmit}
        task={editingTask}
      />
    </div>
  );
};

export default Dashboard;
