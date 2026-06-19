const pool = require("../db/db");

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const { title, due_date, priority, category } = req.body;
    const user_id = req.user.id;

    if (!title) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    const result = await pool.query(
      `INSERT INTO tasks (user_id, title, due_date, priority, category)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, is_completed, due_date, priority, category`,
      [
        user_id,
        title,
        due_date || null,
        priority || "Medium",
        category || "General",
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      message: "Task creation failed",
      error: error.message,
    });
  }
};

// GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const user_id = req.user.id;

    const { search, status, priority, category, sort } = req.query;

    let query = `
      SELECT 
        id,
        title,
        is_completed,
        due_date,
        priority,
        category,
        created_at,
        CASE 
          WHEN due_date IS NOT NULL 
          AND due_date < CURRENT_DATE 
          AND is_completed = false
          THEN true
          ELSE false
        END AS is_overdue
      FROM tasks
      WHERE user_id = $1
      AND deleted_at IS NULL
    `;

    const values = [user_id];
    let count = 2;

    if (search) {
      query += ` AND title ILIKE $${count}`;
      values.push(`%${search}%`);
      count++;
    }

    if (status === "completed") {
      query += ` AND is_completed = true`;
    }

    if (status === "pending") {
      query += ` AND is_completed = false`;
    }

    if (status === "overdue") {
      query += ` AND due_date < CURRENT_DATE AND is_completed = false`;
    }

    if (priority && priority !== "All") {
      query += ` AND priority = $${count}`;
      values.push(priority);
      count++;
    }

    if (category && category !== "All") {
      query += ` AND category = $${count}`;
      values.push(category);
      count++;
    }

    if (sort === "due_date") {
      query += ` ORDER BY due_date ASC NULLS LAST`;
    } else if (sort === "priority") {
      query += `
        ORDER BY 
        CASE priority
          WHEN 'High' THEN 1
          WHEN 'Medium' THEN 2
          WHEN 'Low' THEN 3
          ELSE 4
        END
      `;
    } else {
      query += ` ORDER BY created_at DESC`;
    }

    const result = await pool.query(query, values);

    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({
      message: "Fetching tasks failed",
      error: error.message,
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const {
      title,
      is_completed,
      due_date,
      priority,
      category,
    } = req.body;

    const result = await pool.query(
      `UPDATE tasks
       SET 
         title = COALESCE($1, title),
         is_completed = COALESCE($2, is_completed),
         due_date = COALESCE($3, due_date),
         priority = COALESCE($4, priority),
         category = COALESCE($5, category),
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       AND user_id = $7
       AND deleted_at IS NULL
       RETURNING id, title, is_completed, due_date, priority, category`,
      [
        title,
        is_completed,
        due_date,
        priority,
        category,
        id,
        user_id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      message: "Task update failed",
      error: error.message,
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const result = await pool.query(
      `UPDATE tasks
       SET deleted_at = CURRENT_TIMESTAMP
       WHERE id = $1
       AND user_id = $2
       AND deleted_at IS NULL
       RETURNING id`,
      [id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json({
      message: "Task deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: "Task delete failed",
      error: error.message,
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};