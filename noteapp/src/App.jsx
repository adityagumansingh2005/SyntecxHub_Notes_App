import './App.css'
import { useState, useRef, useEffect } from 'react'

function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('General')
  const [color, setColor] = useState('blue')
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [viewMode, setViewMode] = useState('grid')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const inputRef = useRef(null)
  const contentRef = useRef(null)

  const categories = ['General', 'Work', 'Personal', 'Ideas', 'Todo']
  const colors = ['blue', 'red', 'green', 'yellow', 'purple', 'pink', 'orange']

  // Load notes from localStorage on component mount
  useEffect(() => {
    const savedNotes = localStorage.getItem('notes')
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes))
      } catch (error) {
        console.error('Error loading notes:', error)
      }
    }
  }, [])

  // Save notes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes))
  }, [notes])

  // Focus on title input when component mounts or when not editing
  useEffect(() => {
    if (!editingId && inputRef.current) {
      inputRef.current.focus()
    }
  }, [editingId])

  const addNote = () => {
    if (title.trim() === '' && content.trim() === '') {
      alert('Please enter a title or content')
      return
    }

    if (editingId) {
      // Update existing note
      setNotes(
        notes.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: title || 'Untitled',
                content,
                category,
                color,
                updatedAt: new Date().toISOString(),
              }
            : note
        )
      )
      setEditingId(null)
    } else {
      // Add new note
      const newNote = {
        id: Date.now(),
        title: title || 'Untitled',
        content,
        category,
        color,
        pinned: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setNotes([newNote, ...notes])
    }

    // Clear form
    setTitle('')
    setContent('')
    setCategory('General')
    setColor('blue')
    inputRef.current?.focus()
  }

  const deleteNote = (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(notes.filter((note) => note.id !== id))
    }
  }

  const togglePin = (id) => {
    setNotes(
      notes.map((note) =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    )
  }

  const editNote = (note) => {
    setTitle(note.title)
    setContent(note.content)
    setCategory(note.category || 'General')
    setColor(note.color || 'blue')
    setEditingId(note.id)
    inputRef.current?.focus()
  }

  const cancelEdit = () => {
    setTitle('')
    setContent('')
    setCategory('General')
    setColor('blue')
    setEditingId(null)
    inputRef.current?.focus()
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      addNote()
    }
  }

  const getWordCount = (text) => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length
  }

  // Filter and sort notes
  let filteredNotes = notes.filter(
    (note) =>
      (note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (selectedCategory === 'All' || note.category === selectedCategory)
  )

  // Sort notes
  if (sortBy === 'recent') {
    filteredNotes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  } else if (sortBy === 'oldest') {
    filteredNotes.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  } else if (sortBy === 'alphabetical') {
    filteredNotes.sort((a, b) => a.title.localeCompare(b.title))
  }

  // Separate pinned and unpinned notes
  const pinnedNotes = filteredNotes.filter(n => n.pinned)
  const unpinnedNotes = filteredNotes.filter(n => !n.pinned)
  const sortedNotes = [...pinnedNotes, ...unpinnedNotes]

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>✨ My Notes</h1>
          <p className="subtitle">Organize your thoughts, ideas & tasks</p>
        </div>
        <div className="header-stats">
          <span className="stat">📝 {notes.length} notes</span>
        </div>
      </header>

      <main className="app-main">
        {/* Input Section */}
        <div className="input-card">
          <h2 className="section-title">Create New Note</h2>
          <input
            ref={inputRef}
            type="text"
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="title-input"
            onKeyPress={handleKeyPress}
          />
          <textarea
            ref={contentRef}
            placeholder="Write your note here... (Ctrl+Enter to save)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="content-input"
            onKeyPress={handleKeyPress}
            rows="5"
          />
          <div className="input-controls">
            <div className="control-group">
              <label>Category:</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="select-input"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <label>Color:</label>
              <div className="color-picker">
                {colors.map((c) => (
                  <button
                    key={c}
                    className={`color-option color-${c} ${color === c ? 'active' : ''}`}
                    onClick={() => setColor(c)}
                    title={c}
                  />
                ))}
              </div>
            </div>
            <div className="button-group">
              <button onClick={addNote} className={`btn btn-primary ${editingId ? 'btn-update' : 'btn-add'}`}>
                {editingId ? '✏️ Update' : '➕ Create'}
              </button>
              {editingId && (
                <button onClick={cancelEdit} className="btn btn-secondary">
                  ✕ Cancel
                </button>
              )}
            </div>
          </div>
          {editingId && <p className="editing-indicator">✏️ Editing note...</p>}
        </div>

        {/* Filters and Controls */}
        <div className="controls-section">
          <div className="search-bar">
            <input
              type="text"
              placeholder="🔍 Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filters">
            <div className="filter-group">
              <label>Categories:</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="select-input"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Sort By:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select-input">
                <option value="recent">Most Recent</option>
                <option value="oldest">Oldest First</option>
                <option value="alphabetical">A - Z</option>
              </select>
            </div>

            <div className="filter-group">
              <label>View:</label>
              <div className="view-toggle">
                <button
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                >
                  ⊞
                </button>
                <button
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List view"
                >
                  ☰
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notes Display Section */}
        <div className="notes-section">
          {sortedNotes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-emoji">📭</p>
              <p className="empty-message">
                {notes.length === 0
                  ? 'No notes yet. Create your first note!'
                  : 'No notes match your search.'}
              </p>
            </div>
          ) : (
            <div className={`notes-${viewMode}`}>
              {sortedNotes.map((note) => (
                <div
                  key={note.id}
                  className={`note-card color-${note.color || 'blue'} ${note.pinned ? 'pinned' : ''}`}
                >
                  {note.pinned && <div className="pin-badge">📌 Pinned</div>}
                  <div className="note-header">
                    <div>
                      <h3 className="note-title">{note.title}</h3>
                      <span className="note-category">{note.category}</span>
                    </div>
                    <div className="note-actions">
                      <button
                        onClick={() => togglePin(note.id)}
                        className={`btn-icon pin ${note.pinned ? 'pinned' : ''}`}
                        title={note.pinned ? 'Unpin' : 'Pin'}
                      >
                        📌
                      </button>
                      <button
                        onClick={() => editNote(note)}
                        className="btn-icon edit"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="btn-icon delete"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <p className="note-content">{note.content}</p>
                  <div className="note-footer">
                    <small className="word-count">📊 {getWordCount(note.content)} words</small>
                    <small className="note-date">
                      {new Date(note.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
