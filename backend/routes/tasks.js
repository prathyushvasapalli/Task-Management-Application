const express = require('express');
const router = express.Router();
const { dbQuery } = require('../database');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all task routes
router.use(authMiddleware);

// helper to notify websocket clients
function notifyClients(req, action, data) {
  const broadcast = req.app.get('broadcast');
  if (broadcast) {
    broadcast(req.user.id, action, data);
  }
}

// Get all tasks for current user
router.get('/', async (req, res) => {
  try {
    const tasks = await dbQuery.all(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(tasks);
  } catch (err) {
    console.error('Fetch tasks error:', err);
    res.status(500).json({ error: 'Server error retrieving tasks.' });
  }
});

// Create task
router.post('/', async (req, res) => {
  const { title, description, status, priority, category, due_date } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required.' });
  }

  const taskStatus = status || 'todo';
  const taskPriority = priority || 'medium';
  const taskCategory = category || 'general';

  try {
    const result = await dbQuery.run(
      `INSERT INTO tasks (user_id, title, description, status, priority, category, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, title.trim(), description || '', taskStatus, taskPriority, taskCategory, due_date || '']
    );

    const newTask = await dbQuery.get('SELECT * FROM tasks WHERE id = ?', [result.id]);
    
    notifyClients(req, 'CREATE_TASK', newTask);

    res.status(201).json(newTask);
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Server error creating task.' });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  const { title, description, status, priority, category, due_date } = req.body;
  const taskId = req.params.id;

  try {
    // Check if task exists and belongs to user
    const task = await dbQuery.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, req.user.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized access.' });
    }

    const updatedTitle = title !== undefined ? title.trim() : task.title;
    if (title !== undefined && updatedTitle === '') {
      return res.status(400).json({ error: 'Title cannot be empty.' });
    }

    const updatedDescription = description !== undefined ? description : task.description;
    const updatedStatus = status !== undefined ? status : task.status;
    const updatedPriority = priority !== undefined ? priority : task.priority;
    const updatedCategory = category !== undefined ? category : task.category;
    const updatedDueDate = due_date !== undefined ? due_date : task.due_date;
    const updatedAt = new Date().toISOString();

    await dbQuery.run(
      `UPDATE tasks 
       SET title = ?, description = ?, status = ?, priority = ?, category = ?, due_date = ?, updated_at = ?
       WHERE id = ?`,
      [updatedTitle, updatedDescription, updatedStatus, updatedPriority, updatedCategory, updatedDueDate, updatedAt, taskId]
    );

    const updatedTask = await dbQuery.get('SELECT * FROM tasks WHERE id = ?', [taskId]);

    notifyClients(req, 'UPDATE_TASK', updatedTask);

    res.json(updatedTask);
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Server error updating task.' });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  const taskId = req.params.id;

  try {
    // Check if task exists and belongs to user
    const task = await dbQuery.get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [taskId, req.user.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found or unauthorized access.' });
    }

    await dbQuery.run('DELETE FROM tasks WHERE id = ?', [taskId]);

    notifyClients(req, 'DELETE_TASK', { id: Number(taskId) });

    res.json({ message: 'Task deleted successfully', id: Number(taskId) });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Server error deleting task.' });
  }
});

// Get task statistics
router.get('/stats', async (req, res) => {
  try {
    const total = await dbQuery.get('SELECT count(*) as count FROM tasks WHERE user_id = ?', [req.user.id]);
    
    const statusCounts = await dbQuery.all(
      'SELECT status, count(*) as count FROM tasks WHERE user_id = ? GROUP BY status',
      [req.user.id]
    );

    const priorityCounts = await dbQuery.all(
      'SELECT priority, count(*) as count FROM tasks WHERE user_id = ? GROUP BY priority',
      [req.user.id]
    );

    const stats = {
      total: total.count,
      status: { todo: 0, in_progress: 0, completed: 0 },
      priority: { low: 0, medium: 0, high: 0 }
    };

    statusCounts.forEach(row => {
      stats.status[row.status] = row.count;
    });

    priorityCounts.forEach(row => {
      stats.priority[row.priority] = row.count;
    });

    res.json(stats);
  } catch (err) {
    console.error('Get task stats error:', err);
    res.status(500).json({ error: 'Server error retrieving task statistics.' });
  }
});

module.exports = router;
