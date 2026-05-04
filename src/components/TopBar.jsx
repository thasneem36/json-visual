export default function TopBar({
  filename, searchQuery, onSearch,
  onNew, onCopy, copied,
  fileHandle, hasUnsaved, saveStatus, onSave, onDownload,
}) {
  // Status dot label & colour
  const statusLabel =
    saveStatus === 'saving' ? 'Saving…'
    : saveStatus === 'error' ? 'Save failed'
    : saveStatus === 'saved' ? 'Saved'
    : hasUnsaved             ? 'Unsaved changes'
    : null

  const statusColor =
    saveStatus === 'error'   ? '#ef4444'
    : saveStatus === 'saved' ? '#4ade80'
    : hasUnsaved             ? '#fbbf24'
    : '#4ade80'

  return (
    <div className="topbar">
      {/* ── Left: logo + filename ── */}
      <div className="topbar-left">
        <div className="topbar-logo">
          <span className="logo-braces">{'{}'}</span>
          <span className="logo-name">JSON Editor</span>
        </div>
        <div className="topbar-sep" />
        <span className="topbar-filename" title={filename}>{filename}</span>

        {/* Save status indicator — only when a file handle exists */}
        {fileHandle && statusLabel && (
          <span className="save-status" style={{ color: statusColor }}>
            <span className="save-dot" style={{ background: statusColor }} />
            {statusLabel}
          </span>
        )}
      </div>

      {/* ── Center: search ── */}
      <div className="topbar-center">
        <div className="search-wrap">
          <svg className="search-icon" width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="search-input"
            type="text"
            placeholder="Filter keys…"
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            spellCheck={false}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => onSearch('')} title="Clear">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Right: actions ── */}
      <div className="topbar-right">
        <button className="tb-btn" onClick={onNew} title="Open a new file">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          New
        </button>

        <button className={`tb-btn${copied ? ' tb-btn--success' : ''}`} onClick={onCopy} title="Copy JSON to clipboard">
          {copied ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
              Copy JSON
            </>
          )}
        </button>

        {/* Save (FS API) or Download (fallback) */}
        {fileHandle ? (
          <button
            className={`tb-btn tb-btn--accent${saveStatus === 'saving' ? ' tb-btn--busy' : ''}`}
            onClick={onSave}
            disabled={saveStatus === 'saving'}
            title="Save changes to disk"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            {saveStatus === 'saving' ? 'Saving…' : 'Save'}
          </button>
        ) : (
          <button className="tb-btn tb-btn--accent" onClick={onDownload} title="Download as .json file">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Download
          </button>
        )}
      </div>
    </div>
  )
}
