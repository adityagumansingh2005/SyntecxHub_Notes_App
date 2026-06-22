import './App.css'
import { useState, useRef, useEffect } from 'react'

function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const inputRef = useRef(null)
  const contentRef = useRef(null)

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
                updatedAt: new Date().toLocaleString(),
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
        createdAt: new Date().toLocaleString(),
        updatedAt: new Date().toLocaleString(),
      }
      setNotes([newNote, ...notes])
    }

    // Clear form
    setTitle('')
    setContent('')
    inputRef.current?.focus()
  }

  const deleteNote = (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(notes.filter((note) => note.id !== id))
    }
  }

  const editNote = (note) => {
    setTitle(note.title)
    setContent(note.content)
    setEditingId(note.id)
    inputRef.current?.focus()
  }

  const cancelEdit = () => {
    setTitle('')
    setContent('')
    setEditingId(null)
    inputRef.current?.focus()
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      addNote()
    }
  }

  // Filter notes based on search term
  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📝 My Notes</h1>
        <p className="subtitle">Create, edit, and organize your notes</p>
      </header>

      <main className="app-main">
        {/* Input Section */}
        <div className="input-section">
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
            rows="6"
          />
          <div className="button-group">
            <button
              onClick={addNote}
              className={`btn btn-primary ${editingId ? 'btn-update' : 'btn-add'}`}
            >
              {editingId ? '✏️ Update Note' : '➕ Add Note'}
            </button>
            {editingId && (
              <button onClick={cancelEdit} className="btn btn-secondary">
                ✕ Cancel
              </button>
            )}
          </div>
          {editingId && (
            <p className="editing-indicator">Editing note...</p>
          )}
        </div>

        {/* Search Section */}
        <div className="search-section">
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="note-count">
            {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'}
          </span>
        </div>

        {/* Notes Display Section */}
        <div className="notes-section">
          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-message">
                {notes.length === 0
                  ? '📭 No notes yet. Create your first note!'
                  : '🔍 No notes match your search.'}
              </p>
            </div>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <div key={note.id} className="note-card">
                  <div className="note-header">
                    <h3 className="note-title">{note.title}</h3>
                    <div className="note-actions">
                      <button
                        onClick={() => editNote(note)}
                        className="btn-icon edit"
                        title="Edit note"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="btn-icon delete"
                        title="Delete note"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <p className="note-content">{note.content}</p>
                  <div className="note-footer">
                    <small className="note-date">
                      Created: {note.createdAt}
                    </small>
                    {note.updatedAt !== note.createdAt && (
                      <small className="note-date">
                        Updated: {note.updatedAt}
                      </small>
                    )}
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
