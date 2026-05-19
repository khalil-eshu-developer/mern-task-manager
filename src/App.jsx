import { useState, useEffect } from 'react'
import './App.css'

const API = 'https://mern-backend-api-rx0h.onrender.com/api'

function App() {
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [date, setDate] = useState('')
  const [priority, setPriority] = useState('medium')
  const [filter, setFilter] = useState('all')

  useEffect(() => { fetchTasks() }, [])

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API}/tasks`)
      const data = await res.json()
      if (data.success) setTasks(data.data)
    } catch (err) { console.log('Backend not connected') }
  }

  const addTask = async () => {
    if (!text.trim()) return
    try {
      const res = await fetch(`${API}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, date: date || new Date().toISOString().split('T')[0], priority })
      })
      const data = await res.json()
      if (data.success) { setTasks([data.data, ...tasks]); setText(''); setDate(''); setPriority('medium') }
    } catch (err) { alert('Backend not connected!') }
  }

  const toggle = async (id, done) => {
    try {
      await fetch(`${API}/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: !done })
      })
      setTasks(tasks.map(t => t._id === id ? { ...t, done: !done } : t))
    } catch (err) { console.log(err) }
  }

  const deleteTask = async (id) => {
    try {
      await fetch(`${API}/tasks/${id}`, { method: 'DELETE' })
      setTasks(tasks.filter(t => t._id !== id))
    } catch (err) { console.log(err) }
  }

  const editTask = async (id) => {
    const task = tasks.find(t => t._id === id)
    const newText = prompt('Edit:', task.text)
    if (newText?.trim()) {
      try {
        await fetch(`${API}/tasks/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: newText.trim() })
        })
        setTasks(tasks.map(t => t._id === id ? { ...t, text: newText.trim() } : t))
      } catch (err) { console.log(err) }
    }
  }

  const filtered = tasks.filter(t => {
    if (filter === 'done') return t.done
    if (filter === 'pending') return !t.done
    if (filter === 'high') return t.priority === 'high'
    return true
  })

  const total = tasks.length, done = tasks.filter(t => t.done).length, pending = total - done

  return (
    <div className="app">
      <h1>📋 Task Manager</h1>
      <p className="sub">MERN Stack + Backend</p>

      <div className="stats">
        <div className="stat"><div className="num blue">{total}</div><div className="lbl">Total</div></div>
        <div className="stat"><div className="num green">{done}</div><div className="lbl">Done</div></div>
        <div className="stat"><div className="num orange">{pending}</div><div className="lbl">Pending</div></div>
      </div>

      <div className="form">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Task..." onKeyPress={e => e.key === 'Enter' && addTask()} />
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
        <button onClick={addTask}>➕ Add</button>
      </div>

      <div className="filters">
        {['all', 'pending', 'done', 'high'].map(f => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f === 'high' ? '🔥 High' : f}</button>
        ))}
      </div>

      <div className="tasks">
        {filtered.length === 0 ? <p className="empty">📭 No tasks</p> :
          filtered.map(t => (
            <div key={t._id} className={`task ${t.done ? 'done' : ''}`}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t._id, t.done)} />
              <div className="task-content">
                <div className="task-text">{t.text}</div>
                <div className="task-meta">📅 {t.date} <span className={`pri ${t.priority}`}>{t.priority}</span></div>
              </div>
              <button className="edit" onClick={() => editTask(t._id)}>✏️</button>
              <button className="del" onClick={() => deleteTask(t._id)}>🗑️</button>
            </div>
          ))
        }
      </div>
    </div>
  )
}

export default App