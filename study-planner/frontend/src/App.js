import { useEffect, useState } from 'react';

function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    const response = await fetch('http://localhost:5000/tasks');
    const data = await response.json();
    setTasks(data);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTaskHandler = async () => {
    if (!task.trim()) return;

    await fetch('http://localhost:5000/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task })
    });

    setTask('');
    fetchTasks();
  };

  const deleteTaskHandler = async (index) => {
    await fetch(`http://localhost:5000/tasks/${index}`, {
      method: 'DELETE'
    });

    fetchTasks();
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '720px', margin: '0 auto' }}>
      <h1>Study Planner</h1>
      <p>Add small study tasks and we good.</p>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input
          type="text"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Enter a study task"
          style={{ flex: 1, padding: '0.65rem' }}
        />
        <button onClick={addTaskHandler} style={{ padding: '0.65rem 1rem' }}>
          Add Task
        </button>
      </div>

      <ul style={{ paddingLeft: '1.2rem' }}>
        {tasks.map((task, index) => (
          <li key={index} style={{ marginBottom: '0.75rem' }}>
            {task}
            <button
              onClick={() => deleteTaskHandler(index)}
              style={{ marginLeft: '0.75rem' }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
