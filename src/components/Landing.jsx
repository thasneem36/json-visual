import { useState, useCallback, useRef, useEffect } from 'react'

const supportsFS = typeof window !== 'undefined' && 'showOpenFilePicker' in window

const EXAMPLE_JSON = {
  name: 'JSON Visual Editor',
  version: '1.0.0',
  description: 'Drop a JSON file and get a beautiful editable form.',
  features: ['drag & drop', 'live preview', 'form editor', 'syntax highlight'],
  config: {
    theme: 'dark',
    autoSave: false,
    maxDepth: 10,
    indent: 2,
  },
  author: {
    name: 'Developer',
    email: 'dev@example.com',
    verified: true,
  },
  stats: {
    stars: 42,
    forks: 7,
    rating: null,
  },
}

export default function Landing({ onLoad }) {
  const [dragging, setDragging] = useState(false)
  const [error, setError]       = useState(null)
  const fileInputRef = useRef()

  const showError = (msg) => {
    setError(msg)
    setTimeout(() => setError(null), 3500)
  }

  // Parse text and call onLoad — no file handle (fallback path)
  const parseAndLoad = useCallback((text, name) => {
    try {
      const data = JSON.parse(text)
      onLoad(data, name, null)
    } catch {
      showError('Invalid JSON — please check the format and try again.')
    }
  }, [onLoad])

  // ── File System Access API path (gives us a writable handle) ──
  const handleOpenFile = async () => {
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }],
        multiple: false,
      })
      const file    = await handle.getFile()
      const content = await file.text()
      const data    = JSON.parse(content)
      onLoad(data, file.name, handle)
    } catch (err) {
      // AbortError = user cancelled picker — not an error worth showing
      if (err?.name !== 'AbortError') {
        showError('Could not open the file. Make sure it contains valid JSON.')
      }
    }
  }

  // ── Drag-drop fallback (no handle) ──
  const handleFile = useCallback((file) => {
    if (!file) return
    if (!file.name.endsWith('.json') && file.type !== 'application/json') {
      showError('Please drop a .json file.')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => parseAndLoad(e.target.result, file.name)
    reader.readAsText(file)
  }, [parseAndLoad])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }, [handleFile])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => setDragging(false), [])

  // ── Clipboard ──
  const handleClipboardBtn = async () => {
    try {
      const text = await navigator.clipboard.readText()
      parseAndLoad(text, 'pasted.json')
    } catch {
      showError('Could not read clipboard — try Ctrl+V instead.')
    }
  }

  useEffect(() => {
    const onPaste = (e) => {
      const text = e.clipboardData?.getData('text')
      if (text) parseAndLoad(text, 'pasted.json')
    }
    document.addEventListener('paste', onPaste)
    return () => document.removeEventListener('paste', onPaste)
  }, [parseAndLoad])

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-logo">
          <span className="logo-braces">{'{}'}</span>
          <span className="logo-name">JSON Visual Editor</span>
        </div>
        <p className="landing-tagline">Open a JSON file. Edit it visually. Save in place.</p>
      </header>

      {/* API not supported — show warning banner */}
      {!supportsFS && (
        <div className="fs-warning">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span>
            Your browser doesn't support the File System Access API.
            Files will open in <strong>download-only mode</strong> — edits won't save back to the original file.
          </span>
        </div>
      )}

      {/* Primary CTA — Open File button (FS API path) */}
      {supportsFS && (
        <button className="open-file-btn" onClick={handleOpenFile}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
          </svg>
          Open File
        </button>
      )}

      {/* Divider */}
      <div className="landing-or">
        <span className="landing-or-line" />
        <span className="landing-or-text">or drag &amp; drop</span>
        <span className="landing-or-line" />
      </div>

      {/* Drop zone — always available, fallback path */}
      <div
        className={`drop-zone${dragging ? ' dragging' : ''}${supportsFS ? ' drop-zone--secondary' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current.click()}
        aria-label="Drop JSON file or click to browse"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => handleFile(e.target.files[0])}
          style={{ display: 'none' }}
        />
        <div className="drop-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <p className="drop-primary">Drop your JSON file here</p>
        {supportsFS
          ? <p className="drop-secondary">Download-only mode — no direct save</p>
          : <p className="drop-secondary">or click to browse</p>
        }
      </div>

      {/* Secondary actions */}
      <div className="landing-alts">
        <button className="alt-btn" onClick={handleClipboardBtn}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          Paste from clipboard
        </button>
        <span className="alt-sep">or</span>
        <button className="alt-btn" onClick={() => onLoad(EXAMPLE_JSON, 'example.json', null)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
          Load example JSON
        </button>
      </div>

      <p className="landing-hint">Press <kbd>Ctrl+V</kbd> anywhere to paste JSON</p>

      {error && <div className="error-toast">{error}</div>}
    </div>
  )
}
