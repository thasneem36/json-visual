import { useState } from 'react'

function getType(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

const TYPE_COLOR = {
  string:  '#7dd3a8',
  number:  '#7dd3fc',
  boolean: '#f0abfc',
  null:    '#f0abfc',
  object:  '#c8f564',
  array:   '#fbbf24',
}

function TypeBadge({ type }) {
  const color = TYPE_COLOR[type] || '#888'
  return (
    <span className="type-badge" style={{ color, borderColor: color + '40' }}>
      {type}
    </span>
  )
}

function hasMatch(value, label, query) {
  if (!query) return true
  const q = query.toLowerCase()
  if (label !== undefined && String(label).toLowerCase().includes(q)) return true
  if (typeof value === 'string' && value.toLowerCase().includes(q)) return true
  if (typeof value === 'object' && value !== null) {
    const entries = Array.isArray(value)
      ? value.map((v, i) => [i, v])
      : Object.entries(value)
    return entries.some(([k, v]) => hasMatch(v, k, q))
  }
  return false
}

function CollapseIcon({ open }) {
  return (
    <svg
      width="12" height="12" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round"
      style={{
        transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
        transition: 'transform 0.15s ease',
        flexShrink: 0,
      }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function AddFieldRow({ onAdd, onCancel, isArray }) {
  const [key, setKey] = useState('')
  const [val, setVal] = useState('')

  const commit = () => {
    let parsed
    try { parsed = JSON.parse(val) } catch { parsed = val }
    if (isArray) {
      onAdd(parsed)
    } else {
      if (!key.trim()) return
      onAdd({ key: key.trim(), value: parsed })
    }
    setKey('')
    setVal('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter') commit()
    if (e.key === 'Escape') onCancel()
  }

  return (
    <div className="add-row">
      {!isArray && (
        <input
          className="add-input add-key"
          placeholder="key"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
        />
      )}
      <input
        className="add-input add-val"
        placeholder="value (JSON or string)"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={onKeyDown}
        autoFocus={isArray}
      />
      <button className="add-confirm" onClick={commit}>Add</button>
      <button className="add-cancel" onClick={onCancel}>Cancel</button>
    </div>
  )
}

function FormNode({ label, value, onChange, onDelete, depth, searchQuery }) {
  const [open, setOpen] = useState(true)
  const [adding, setAdding] = useState(false)

  const type = getType(value)
  const isOpen = searchQuery ? true : open

  if (!hasMatch(value, label, searchQuery)) return null

  const labelEl = label !== undefined ? (
    <span className="field-key">
      {typeof label === 'number'
        ? <span className="field-index">[{label}]</span>
        : label}
    </span>
  ) : null

  if (type === 'object') {
    const keys = Object.keys(value)

    const handleAdd = ({ key, value: newVal }) => {
      onChange({ ...value, [key]: newVal })
      setAdding(false)
    }

    return (
      <div className="fn">
        <div
          className="fn-header fn-header--collapsible"
          onClick={() => { if (!searchQuery) setOpen(o => !o) }}
        >
          <button className="collapse-btn" tabIndex={-1}>
            <CollapseIcon open={isOpen} />
          </button>
          {labelEl}
          <TypeBadge type="object" />
          <span className="fn-meta">{keys.length} {keys.length === 1 ? 'key' : 'keys'}</span>
          {onDelete && (
            <button
              className="delete-btn"
              onClick={(e) => { e.stopPropagation(); onDelete() }}
              title="Delete"
            >×</button>
          )}
        </div>

        {isOpen && (
          <div className="fn-children">
            {keys.map((k) => (
              <FormNode
                key={k}
                label={k}
                value={value[k]}
                onChange={(newVal) => onChange({ ...value, [k]: newVal })}
                onDelete={() => {
                  const next = { ...value }
                  delete next[k]
                  onChange(next)
                }}
                depth={depth + 1}
                searchQuery={searchQuery}
              />
            ))}
            {adding
              ? <AddFieldRow isArray={false} onAdd={handleAdd} onCancel={() => setAdding(false)} />
              : <button className="add-btn" onClick={() => setAdding(true)}>+ add field</button>
            }
          </div>
        )}
      </div>
    )
  }

  if (type === 'array') {
    const handleAdd = (newVal) => {
      onChange([...value, newVal === '' ? '' : newVal])
      setAdding(false)
    }

    return (
      <div className="fn">
        <div
          className="fn-header fn-header--collapsible"
          onClick={() => { if (!searchQuery) setOpen(o => !o) }}
        >
          <button className="collapse-btn" tabIndex={-1}>
            <CollapseIcon open={isOpen} />
          </button>
          {labelEl}
          <TypeBadge type="array" />
          <span className="fn-meta">{value.length} {value.length === 1 ? 'item' : 'items'}</span>
          {onDelete && (
            <button
              className="delete-btn"
              onClick={(e) => { e.stopPropagation(); onDelete() }}
              title="Delete"
            >×</button>
          )}
        </div>

        {isOpen && (
          <div className="fn-children">
            {value.map((item, i) => (
              <FormNode
                key={i}
                label={i}
                value={item}
                onChange={(newVal) => {
                  const next = [...value]
                  next[i] = newVal
                  onChange(next)
                }}
                onDelete={() => onChange(value.filter((_, idx) => idx !== i))}
                depth={depth + 1}
                searchQuery={searchQuery}
              />
            ))}
            {adding
              ? <AddFieldRow isArray={true} onAdd={handleAdd} onCancel={() => setAdding(false)} />
              : <button className="add-btn" onClick={() => setAdding(true)}>+ add item</button>
            }
          </div>
        )}
      </div>
    )
  }

  // Primitives — string, number, boolean, null
  return (
    <div className="fn fn--primitive">
      <div className="fn-header">
        {labelEl}
        <TypeBadge type={type} />
        <div className="fn-input-wrap">
          {type === 'string' && (
            <input
              className="fn-input"
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              spellCheck={false}
            />
          )}
          {type === 'number' && (
            <input
              className="fn-input fn-input--number"
              type="number"
              value={value}
              onChange={(e) => onChange(Number(e.target.value))}
            />
          )}
          {type === 'boolean' && (
            <button
              className={`toggle${value ? ' toggle--on' : ''}`}
              onClick={() => onChange(!value)}
              title={String(value)}
            >
              <span className="toggle-thumb" />
            </button>
          )}
          {type === 'null' && (
            <span className="null-chip">null</span>
          )}
        </div>
        {onDelete && (
          <button className="delete-btn" onClick={onDelete} title="Delete">×</button>
        )}
      </div>
    </div>
  )
}

export default function FormEditor({ data, onChange, searchQuery }) {
  return (
    <div className="form-editor">
      <FormNode
        value={data}
        onChange={onChange}
        depth={0}
        searchQuery={searchQuery}
      />
    </div>
  )
}
