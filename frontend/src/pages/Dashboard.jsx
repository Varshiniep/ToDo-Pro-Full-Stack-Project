import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import toast from "react-hot-toast";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskServices";

import { getProfile } from "../services/profileService";

function Dashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  const [profileImage, setProfileImage] = useState(
    localStorage.getItem("profileImage") || ""
  );

  const [form, setForm] = useState({
    title: "",
    due_date: "",
    priority: "Medium",
    category: "General",
  });

  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    priority: "All",
    category: "All",
    sort: "latest",
  });

  const today = new Date().toISOString().slice(0, 10);

  const getDateOnly = (dateValue) => {
    if (!dateValue) return "";
    return new Date(dateValue).toISOString().slice(0, 10);
  };

  const fetchProfile = async () => {
    try {
      const data = await getProfile();
      setUser(data);
    } catch {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const fetchAllTasks = async () => {
    const data = await getTasks();
    setAllTasks(data);
  };

  const fetchFilteredTasks = async () => {
    try {
      const query = {};

      if (filters.search) query.search = filters.search;
      if (filters.status !== "all") query.status = filters.status;
      if (filters.priority !== "All") query.priority = filters.priority;
      if (filters.category !== "All") query.category = filters.category;
      if (filters.sort) query.sort = filters.sort;

      const data = await getTasks(query);
      setTasks(data);
    } catch {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchAllTasks();
  }, []);

  useEffect(() => {
    fetchFilteredTasks();
  }, [filters]);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const refreshEverything = async () => {
    await fetchAllTasks();
    await fetchFilteredTasks();
  };

  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((task) => task.is_completed).length;
  const pendingTasks = allTasks.filter((task) => !task.is_completed).length;
  const overdueTasks = allTasks.filter((task) => task.is_overdue).length;
  const todayTasks = allTasks.filter(
    (task) => getDateOnly(task.due_date) === today
  );

  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const completedList = allTasks.filter((task) => task.is_completed);
  const pendingList = allTasks.filter((task) => !task.is_completed);
  const overdueList = allTasks.filter((task) => task.is_overdue);

  const chartData = [
    { name: "Completed", value: completedTasks },
    { name: "Pending", value: pendingTasks },
    { name: "Overdue", value: overdueTasks },
  ];

  const chartColors = ["#16a34a", "#2563eb", "#dc2626"];

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleAddTask = async () => {
    if (!form.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    await createTask(form);
    toast.success("Task added successfully");

    setForm({
      title: "",
      due_date: "",
      priority: "Medium",
      category: "General",
    });

    refreshEverything();
  };

  const handleCompleteTask = async (task) => {
    await updateTask(task.id, {
      is_completed: !task.is_completed,
    });

    toast.success(task.is_completed ? "Task reopened" : "Task completed");
    refreshEverything();
  };

  const handleEditTask = async (task) => {
    const newTitle = prompt("Edit task title:", task.title);
    if (!newTitle || !newTitle.trim()) return;

    await updateTask(task.id, { title: newTitle });
    toast.success("Task updated successfully");
    refreshEverything();
  };

  const handleDeleteTask = async (id) => {
    await deleteTask(id);
    toast.success("Task deleted successfully");
    refreshEverything();
  };

  const handleProfileImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfileImage(reader.result);
      localStorage.setItem("profileImage", reader.result);
      toast.success("Profile picture updated");
    };

    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const renderTaskCard = (task) => (
    <div
      className={task.is_overdue ? "task-item overdue-task" : "task-item"}
      key={task.id}
    >
      <div className="task-left">
        <button
          className={
            task.is_completed ? "task-check completed-check" : "task-check"
          }
          onClick={() => handleCompleteTask(task)}
        >
          ✓
        </button>

        <div>
          <span className={task.is_completed ? "task-completed" : ""}>
            {task.title}
          </span>

          <div className="task-meta">
            <span>{task.category}</span>
            <span className={`priority ${task.priority}`}>{task.priority}</span>

            {task.due_date && (
              <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
            )}

            {task.is_overdue && (
              <span className="overdue-label">Reminder: Overdue</span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button className="edit-btn" onClick={() => handleEditTask(task)}>
          Edit
        </button>

        <button className="complete-btn" onClick={() => handleCompleteTask(task)}>
          {task.is_completed ? "Undo" : "Complete"}
        </button>

        <button className="delete-btn" onClick={() => handleDeleteTask(task.id)}>
          Delete
        </button>
      </div>
    </div>
  );

  const renderTopTitle = () => {
    if (activeTab === "Dashboard") {
      return (
        <div>
          <h1>Welcome back, {user?.user_name || "User"} 👋</h1>
          <p>{user?.email || "Manage your daily tasks efficiently."}</p>
        </div>
      );
    }

    return (
      <div>
        <h1>{activeTab}</h1>
        <p>
          {activeTab === "Tasks" && "Add, edit, view, complete, and delete tasks."}
          {activeTab === "Analytics" && "Track your task completion and progress."}
          {activeTab === "Calendar" && "View your tasks based on due dates."}
          {activeTab === "Notifications" && "Check reminders and overdue alerts."}
          {activeTab === "Profile" && "Manage your account and profile picture."}
        </p>
      </div>
    );
  };

  const renderDashboardTab = () => (
    <>
      <section className="stats-grid four-cols">
        <div className="stat-card">
          <p>Total Tasks</p>
          <h2>{totalTasks}</h2>
        </div>

        <div className="stat-card">
          <p>Completed</p>
          <h2>{completedTasks}</h2>
        </div>

        <div className="stat-card">
          <p>Pending</p>
          <h2>{pendingTasks}</h2>
        </div>

        <div className="stat-card warning-card">
          <p>Overdue</p>
          <h2>{overdueTasks}</h2>
        </div>
      </section>

      <section className="summary-grid">
        <div className="summary-list-card">
          <h3>Today’s Tasks</h3>
          {todayTasks.length === 0 ? (
            <p className="mini-empty">No tasks for today.</p>
          ) : (
            todayTasks.map((task) => (
              <div className="mini-task-row" key={task.id}>
                <span>{task.title}</span>
                <small>{task.priority}</small>
              </div>
            ))
          )}
        </div>

        <div className="summary-list-card">
          <h3>Pending Tasks</h3>
          {pendingList.length === 0 ? (
            <p className="mini-empty">No pending tasks.</p>
          ) : (
            pendingList.slice(0, 5).map((task) => (
              <div className="mini-task-row" key={task.id}>
                <span>{task.title}</span>
                <small>{task.priority}</small>
              </div>
            ))
          )}
        </div>

        <div className="summary-list-card">
          <h3>Completed Tasks</h3>
          {completedList.length === 0 ? (
            <p className="mini-empty">No completed tasks yet.</p>
          ) : (
            completedList.slice(0, 5).map((task) => (
              <div className="mini-task-row" key={task.id}>
                <span>{task.title}</span>
                <small>{task.priority}</small>
              </div>
            ))
          )}
        </div>

        <div className="summary-list-card">
          <h3>Overdue Tasks</h3>
          {overdueList.length === 0 ? (
            <p className="mini-empty">No overdue tasks.</p>
          ) : (
            overdueList.slice(0, 5).map((task) => (
              <div className="mini-task-row" key={task.id}>
                <span>{task.title}</span>
                <small>{task.priority}</small>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );

  const renderTasksTab = () => (
    <section className="task-panel">
      <div className="task-panel-header">
        <div>
          <h2>Task Manager</h2>
          <p>Add, view, edit, complete, and delete your tasks.</p>
        </div>
      </div>

      <div className="todo-form-grid">
        <input
          type="text"
          name="title"
          placeholder="Write your task..."
          value={form.title}
          onChange={handleFormChange}
        />

        <input
          type="date"
          name="due_date"
          value={form.due_date}
          onChange={handleFormChange}
        />

        <select name="priority" value={form.priority} onChange={handleFormChange}>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <select name="category" value={form.category} onChange={handleFormChange}>
          <option>General</option>
          <option>Study</option>
          <option>Work</option>
          <option>Project</option>
          <option>Personal</option>
        </select>

        <button onClick={handleAddTask}>Add Task</button>
      </div>

      <div className="filter-grid">
        <input
          type="text"
          name="search"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={handleFilterChange}
        />

        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="all">All</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
        </select>

        <select name="priority" value={filters.priority} onChange={handleFilterChange}>
          <option>All</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <select name="category" value={filters.category} onChange={handleFilterChange}>
          <option>All</option>
          <option>General</option>
          <option>Study</option>
          <option>Work</option>
          <option>Project</option>
          <option>Personal</option>
        </select>

        <select name="sort" value={filters.sort} onChange={handleFilterChange}>
          <option value="latest">Latest</option>
          <option value="due_date">Due Date</option>
          <option value="priority">Priority</option>
        </select>
      </div>

      <div className="task-list">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks found</h3>
            <p>Add a task or adjust your filters.</p>
          </div>
        ) : (
          tasks.map((task) => renderTaskCard(task))
        )}
      </div>
    </section>
  );

  const renderAnalyticsTab = () => (
    <>
      <section className="stats-grid four-cols">
        <div className="stat-card">
          <p>Total</p>
          <h2>{totalTasks}</h2>
        </div>

        <div className="stat-card">
          <p>Completed</p>
          <h2>{completedTasks}</h2>
        </div>

        <div className="stat-card">
          <p>Pending</p>
          <h2>{pendingTasks}</h2>
        </div>

        <div className="stat-card warning-card">
          <p>Overdue</p>
          <h2>{overdueTasks}</h2>
        </div>
      </section>

      <section className="analytics-grid">
        <div className="progress-panel">
          <h2>My Progress</h2>
          <p>{progress}% of your tasks are completed.</p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="chart-card">
          <h2>Completion Analytics</h2>

          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={90}
              >
                {chartData.map((entry, index) => (
                  <Cell key={entry.name} fill={chartColors[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );

  const renderCalendarTab = () => (
    <section className="calendar-panel">
      <h2>Calendar View</h2>
      <p>Tasks grouped by due date.</p>

      {allTasks.filter((task) => task.due_date).length === 0 ? (
        <div className="empty-state">
          <h3>No scheduled tasks</h3>
          <p>Add due dates to see tasks here.</p>
        </div>
      ) : (
        allTasks
          .filter((task) => task.due_date)
          .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
          .map((task) => (
            <div className="calendar-item" key={task.id}>
              <strong>{new Date(task.due_date).toLocaleDateString()}</strong>
              <span>{task.title}</span>
              <small>
                {task.category} • {task.priority}
              </small>
            </div>
          ))
      )}
    </section>
  );

  const renderNotificationsTab = () => (
    <section className="notification-panel">
      <h2>Notification Center</h2>
      <p>Important task reminders.</p>

      {overdueTasks > 0 && (
        <div className="notification-card danger">
          🔴 You have {overdueTasks} overdue task(s).
        </div>
      )}

      {todayTasks.length > 0 && (
        <div className="notification-card info">
          🔵 You have {todayTasks.length} task(s) due today.
        </div>
      )}

      {overdueTasks === 0 && todayTasks.length === 0 && (
        <div className="notification-card success">
          ✅ No urgent reminders. You are on track.
        </div>
      )}
    </section>
  );

  const renderProfileTab = () => (
    <section className="profile-panel">
      {profileImage ? (
        <img src={profileImage} alt="Profile" className="profile-image" />
      ) : (
        <div className="large-avatar">
          {user?.user_name?.charAt(0).toUpperCase() || "U"}
        </div>
      )}

      <label className="upload-btn">
        Upload Picture
        <input type="file" accept="image/*" onChange={handleProfileImage} />
      </label>

      <h2>{user?.user_name || "User"}</h2>
      <p>{user?.email || "user@email.com"}</p>

      <div className="profile-stats">
        <div>
          <strong>{totalTasks}</strong>
          <span>Total Tasks</span>
        </div>

        <div>
          <strong>{completedTasks}</strong>
          <span>Completed</span>
        </div>

        <div>
          <strong>{progress}%</strong>
          <span>Progress</span>
        </div>
      </div>
    </section>
  );

  return (
    <div className={darkMode ? "dashboard-page dark-mode" : "dashboard-page"}>
      <aside className="sidebar">
        <div className="sidebar-logo">TodoPro</div>

        <div className="sidebar-menu">
          {[
            "Dashboard",
            "Tasks",
            "Analytics",
            "Calendar",
            "Notifications",
            "Profile",
          ].map((item) => (
            <button
              key={item}
              className={activeTab === item ? "active-menu" : ""}
              onClick={() => setActiveTab(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          {renderTopTitle()}

          <div className="profile-box">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="avatar-img" />
            ) : (
              <div className="avatar">
                {user?.user_name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            <div className="profile-info">
              <strong>{user?.user_name || "User"}</strong>
              <span>{user?.email || "user@email.com"}</span>
            </div>

            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>

            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {activeTab === "Dashboard" && renderDashboardTab()}
        {activeTab === "Tasks" && renderTasksTab()}
        {activeTab === "Analytics" && renderAnalyticsTab()}
        {activeTab === "Calendar" && renderCalendarTab()}
        {activeTab === "Notifications" && renderNotificationsTab()}
        {activeTab === "Profile" && renderProfileTab()}
      </main>
    </div>
  );
}

export default Dashboard;