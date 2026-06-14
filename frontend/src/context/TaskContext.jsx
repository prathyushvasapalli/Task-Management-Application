import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { useAuth } from './AuthContext';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const { token, authFetch, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Fetch all tasks
  const fetchTasks = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await authFetch('/tasks');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch tasks');
      setTasks(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Create a new task
  const createTask = async (taskData) => {
    try {
      const res = await authFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create task');
      // State will be updated by WebSocket, but we can update it locally immediately for fast feedback
      setTasks(prev => {
        if (prev.some(t => t.id === data.id)) return prev;
        return [data, ...prev];
      });
      return data;
    } catch (err) {
      console.error('Error creating task:', err);
      throw err;
    }
  };

  // Update an existing task
  const updateTask = async (id, taskData) => {
    try {
      const res = await authFetch(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(taskData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update task');
      // Update local state immediately
      setTasks(prev => prev.map(t => t.id === id ? data : t));
      return data;
    } catch (err) {
      console.error('Error updating task:', err);
      throw err;
    }
  };

  // Delete a task
  const deleteTask = async (id) => {
    try {
      const res = await authFetch(`/tasks/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete task');
      // Update local state immediately
      setTasks(prev => prev.filter(t => t.id !== id));
      return data;
    } catch (err) {
      console.error('Error deleting task:', err);
      throw err;
    }
  };

  // Connect to WebSockets
  const connectWebSocket = () => {
    if (!token) return;

    if (wsRef.current && (wsRef.current.readyState === WebSocket.CONNECTING || wsRef.current.readyState === WebSocket.OPEN)) {
      return;
    }

    console.log('Connecting to WebSocket server...');
    const ws = new WebSocket('ws://localhost:5000');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connection established. Authenticating...');
      ws.send(JSON.stringify({
        type: 'authenticate',
        token: token
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log('Received WebSocket message:', message);

        if (message.action && message.data) {
          const { action, data } = message;

          switch (action) {
            case 'CREATE_TASK':
              setTasks(prev => {
                // Prevent duplicate addition
                if (prev.some(t => t.id === data.id)) return prev;
                return [data, ...prev];
              });
              break;
            case 'UPDATE_TASK':
              setTasks(prev => prev.map(t => t.id === data.id ? data : t));
              break;
            case 'DELETE_TASK':
              setTasks(prev => prev.filter(t => t.id !== data.id));
              break;
            default:
              break;
          }
        }
      } catch (err) {
        console.error('Error parsing WS message:', err);
      }
    };

    ws.onclose = (e) => {
      console.log(`WebSocket connection closed (code: ${e.code}). Reconnecting in 3s...`);
      wsRef.current = null;
      
      // Auto-reconnect after 3 seconds
      if (token) {
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket();
        }, 3000);
      }
    };

    ws.onerror = (err) => {
      console.error('WebSocket connection error:', err);
      ws.close();
    };
  };

  // Fetch tasks on initial mount or token change
  useEffect(() => {
    if (token) {
      fetchTasks();
      connectWebSocket();
    } else {
      setTasks([]);
      if (wsRef.current) {
        wsRef.current.close();
      }
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [token]);

  return (
    <TaskContext.Provider value={{ tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => useContext(TaskContext);
export default TaskContext;
