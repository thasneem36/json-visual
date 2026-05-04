import { useState } from 'react'
import TopBar from './TopBar'
import NewItemForm from './NewItemForm'
import FormEditor from './FormEditor'
import JSONPreview from './JSONPreview'

export default function Editor({ data, onChange, filename, fileHandle, onNew }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [copied, setCopied]           = useState(false)
  const [hasUnsaved, setHasUnsaved]   = useState(false)
  const [saveStatus, setSaveStatus]   = useState(null) // null | 'saving' | 'saved' | 'error'

  // Wrap onChange so every edit marks the doc dirty
  const handleChange = (newData) => {
    onChange(newData)
    setHasUnsaved(true)
    if (saveStatus === 'saved') setSaveStatus(null)
  }

  // ── Copy JSON ──
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* unavailable */ }
  }

  // ── Save (FS API) ──
  const handleSave = async () => {
    if (!fileHandle) return
    setSaveStatus('saving')
    try {
      const writable = await fileHandle.createWritable()
      await writable.write(JSON.stringify(data, null, 2))
      await writable.close()
      setHasUnsaved(false)
      setSaveStatus('saved')
      // Reset indicator after a few seconds so it doesn't permanently linger
      setTimeout(() => setSaveStatus(null), 3000)
    } catch {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus(null), 4000)
    }
  }

  // ── Download fallback ──
  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="editor-shell">
      <TopBar
        filename={filename}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        onNew={onNew}
        onCopy={handleCopy}
        copied={copied}
        fileHandle={fileHandle}
        hasUnsaved={hasUnsaved}
        saveStatus={saveStatus}
        onSave={handleSave}
        onDownload={handleDownload}
      />

      <div className="editor-body">
        <div className="editor-pane editor-pane--left">
          <div className="pane-header">
            <span className="pane-title">Form Editor</span>
          </div>
          <div className="pane-scroll">
            <NewItemForm data={data} onChange={handleChange} />
            <FormEditor data={data} onChange={handleChange} searchQuery={searchQuery} />
          </div>
        </div>

        <div className="editor-gutter" />

        <div className="editor-pane editor-pane--right">
          <div className="pane-header">
            <span className="pane-title">Live JSON</span>
            <span className="pane-live">live</span>
          </div>
          <div className="pane-scroll">
            <JSONPreview data={data} />
          </div>
        </div>
      </div>
    </div>
  )
}
