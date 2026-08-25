import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editId, setEditId] = useState(null);

  const navigate = useNavigate();

  const API_URL = "http://localhost:5000/api/tasks";
  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [token, navigate]);

  const getTasks = async () => {
    try {
      const response = await axios.get(API_URL, config);
      setTasks(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
      }
    }
  };

  useEffect(() => {
    if (token) {
      getTasks();
    }
  }, []);

  const saveTask = async () => {
    if (!task.trim()) {
      alert("Please enter a task");
      return;
    }

    try {
      if (editId) {
        const response = await axios.put(
          `${API_URL}/${editId}`,
          { title: task },
          config
        );

        setTasks(
          tasks.map((item) =>
            item._id === editId ? response.data : item
          )
        );

        setEditId(null);
        setTask("");
      } else {
        const response = await axios.post(
          API_URL,
          { title: task },
          config
        );

        setTasks([...tasks, response.data]);
        setTask("");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const completeTask = async (item) => {
    try {
      const response = await axios.put(
        `${API_URL}/${item._id}`,
        {
          title: item.title,
          completed: !item.completed,
        },
        config
      );

      setTasks(
        tasks.map((task) =>
          task._id === item._id ? response.data : task
        )
      );
    } catch (error) {
      console.log(error);
    }
  };

  const editTask = (item) => {
    setTask(item.title);
    setEditId(item._id);
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, config);

      setTasks(
        tasks.filter((item) => item._id !== id)
      );
    } catch (error) {
      console.log(error);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const completedTasks = tasks.filter(
    (item) => item.completed
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  return (
    <div className="dashboard">

      {/* NAVBAR */}
      <nav className="navbar">
        <h2>Task Manager</h2>

        <button onClick={logout}>
          Logout
        </button>
      </nav>

      {/* MAIN */}
      <main className="dashboard-content">

        <div className="welcome">
          <h1>My Dashboard</h1>
          <p>Manage your tasks easily and stay productive.</p>
        </div>

        {/* STATISTICS */}
        <div className="stats">

          <div className="stat-card">
            <h3>Total Tasks</h3>
            <p>{tasks.length}</p>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <p>{completedTasks}</p>
          </div>

          <div className="stat-card">
            <h3>Pending</h3>
            <p>{pendingTasks}</p>
          </div>

        </div>

        {/* ADD TASK */}
        <div className="add-task">

          <input
            type="text"
            placeholder="What do you need to do?"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                saveTask();
              }
            }}
          />

          <button onClick={saveTask}>
            {editId ? "Update Task" : "Add Task"}
          </button>

        </div>

        {/* TASK LIST */}
        <div className="task-section">

          <h2>My Tasks</h2>

          {tasks.length === 0 ? (
            <div className="empty">
              <h3>No tasks yet</h3>
              <p>Add your first task above.</p>
            </div>
          ) : (
            tasks.map((item) => (
              <div
                className={`task-card ${
                  item.completed ? "task-completed" : ""
                }`}
                key={item._id}
              >

                <div className="task-info">

                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => completeTask(item)}
                  />

                  <span>{item.title}</span>

                </div>

                <div className="task-actions">

                  <button
                    className="edit-btn"
                    onClick={() => editTask(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(item._id)}
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))
          )}

        </div>

      </main>

    </div>
  );
}

export default Dashboard;