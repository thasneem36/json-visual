import { useState, useMemo } from 'react'

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
function getType(v) {
  if (v === null) return 'null'
  if (Array.isArray(v)) return 'array'
  return typeof v
}

function defaultFor(type) {
  if (type === 'number')  return 0
  if (type === 'boolean') return false
  if (type === 'array')   return ['']   // seed with one empty row
  return ''
}

function inferObjectSchema(items) {
  const schema = {}
  items.slice(0, 10).forEach((item) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      Object.entries(item).forEach(([k, v]) => {
        if (!(k in schema)) schema[k] = getType(v)
      })
    }
  })
  return schema
}

function blankForm(schema) {
  return Object.fromEntries(
    Object.entries(schema).map(([k, t]) => [k, defaultFor(t)])
  )
}

/** Compute next auto-ID from an array of objects that have numeric id fields. */
function nextId(data) {
  const ids = data.map((item) => {
    const v = item?.id
    if (typeof v === 'number') return v
    if (typeof v === 'string') return parseInt(v, 10) || 0
    return 0
  })
  return Math.max(0, ...ids) + 1
}

/* ─────────────────────────────────────────────
   ArraySubFields — multi-row input for array fields
───────────────────────────────────────────── */
function ArraySubFields({ values, onChange }) {
  const update = (i, v) => {
    const next = [...values]
    next[i] = v
    onChange(next)
  }
  const addRow    = () => onChange([...values, ''])
  const removeRow = (i) => onChange(values.filter((_, idx) => idx !== i))

  return (
    <div className="asf">
      {values.map((val, i) => (
        <div key={i} className="asf-row">
          <input
            className="nif-input asf-input"
            type="text"
            value={val}
            onChange={(e) => update(i, e.target.value)}
            spellCheck={false}
            placeholder="value"
          />
          <button
            className="asf-add"
            onClick={addRow}
            type="button"
            title="Add another value"
          >
            + Add Sub Field
          </button>
          {values.length > 1 && (
            <button
              className="asf-remove"
              onClick={() => removeRow(i)}
              type="button"
              title="Remove"
            >
              ×
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

/* ─────────────────────────────────────────────
   FieldInput — scalar types
───────────────────────────────────────────── */
function FieldInput({ type, value, onChange }) {
  if (type === 'boolean') {
    return (
      <button
        className={`nif-toggle${value ? ' nif-toggle--on' : ''}`}
        onClick={() => onChange(!value)}
        type="button"
      >
        <span className="nif-thumb" />
      </button>
    )
  }
  if (type === 'number') {
    return (
      <input
        className="nif-input nif-input--num"
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        spellCheck={false}
      />
    )
  }
  const isComplex = type === 'object'
  return (
    <input
      className="nif-input"
      type="text"
      value={value}
      onChange={(e) => {
        const raw = e.target.value
        if (isComplex) {
          try { onChange(JSON.parse(raw)) } catch { onChange(raw) }
        } else {
          onChange(raw)
        }
      }}
      placeholder={isComplex ? 'JSON value' : ''}
      spellCheck={false}
    />
  )
}

/* ─────────────────────────────────────────────
   Main component
───────────────────────────────────────────── */
export default function NewItemForm({ data, onChange }) {
  /* ── mode detection ── */
  const { mode, schema, primitiveType } = useMemo(() => {
    if (!Array.isArray(data)) {
      if (data && typeof data === 'object') return { mode: 'object' }
      return { mode: 'none' }
    }
    if (data.length === 0) return { mode: 'array-empty' }

    const first = data[0]
    if (first && typeof first === 'object' && !Array.isArray(first)) {
      return { mode: 'array-objects', schema: inferObjectSchema(data) }
    }
    return { mode: 'array-primitives', primitiveType: getType(first) }
  }, [data])

  /* ── form state ── */
  const [objForm, setObjForm] = useState(() =>
    mode === 'array-objects' && schema ? blankForm(schema) : {}
  )
  const [primVal, setPrimVal]     = useState('')
  const [newKey, setNewKey]       = useState('')
  const [newVal, setNewVal]       = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [flash, setFlash]         = useState(false)

  if (mode === 'none') return null

  /* ── auto-ID: does the schema have an 'id' field? ── */
  const hasAutoId = mode === 'array-objects' && schema && 'id' in schema
  const autoIdVal = hasAutoId ? nextId(data) : null

  const triggerFlash = () => {
    setFlash(true)
    setTimeout(() => setFlash(false), 600)
  }

  /* ── ADD handlers ── */
  const handleAddObject = () => {
    if (!schema) return

    const newItem = {}

    // Prepend auto-ID so it's always the first key
    if (hasAutoId) newItem.id = autoIdVal

    Object.entries(schema).forEach(([k, t]) => {
      if (k === 'id' && hasAutoId) return // already set above

      const v = objForm[k]

      if (t === 'array') {
        // Collect non-empty rows; keep at least an empty array
        const rows = Array.isArray(v) ? v.map(s => s.trim()).filter(Boolean) : []
        newItem[k] = rows
      } else {
        newItem[k] = v === '' && t !== 'string' ? defaultFor(t) : v
      }
    })

    onChange([...data, newItem])
    setObjForm(blankForm(schema))
    triggerFlash()
  }

  const handleAddPrimitive = () => {
    let parsed = primVal
    try { parsed = JSON.parse(primVal) } catch { parsed = primVal }
    onChange([...(Array.isArray(data) ? data : []), parsed])
    setPrimVal('')
    triggerFlash()
  }

  const handleAddField = () => {
    if (!newKey.trim()) return
    let parsed = newVal
    try { parsed = JSON.parse(newVal) } catch { parsed = newVal }
    onChange({ ...data, [newKey.trim()]: parsed })
    setNewKey('')
    setNewVal('')
    triggerFlash()
  }

  const onKeyDown = (submit) => (e) => {
    if (e.key === 'Enter') submit()
  }

  /* ── title ── */
  const title =
    mode === 'object'          ? 'Add new field'
    : mode === 'array-objects' ? 'Add new item'
    : 'Add item'

  return (
    <div className={`nif${flash ? ' nif--flash' : ''}`}>
      {/* ── Collapsible header ── */}
      <div className="nif-header" onClick={() => setCollapsed(c => !c)}>
        <svg
          className="nif-chevron"
          width="12" height="12" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <span className="nif-title">{title}</span>
      </div>

      {/* ── Body ── */}
      {!collapsed && (
        <div className="nif-body">

          {/* ══ Array of objects ══ */}
          {mode === 'array-objects' && schema && (
            <>
              <div className="nif-fields">
                {Object.entries(schema).map(([k, t]) => {
                  /* Auto-ID field — show computed value, no input */
                  if (k === 'id' && hasAutoId) {
                    return (
                      <div key={k} className="nif-row">
                        <label className="nif-label">{k}</label>
                        <div className="nif-type">{t}</div>
                        <span className="nif-auto-badge">
                          auto → {autoIdVal}
                        </span>
                      </div>
                    )
                  }

                  /* Array field — multi-row sub-field input */
                  if (t === 'array') {
                    const rows = Array.isArray(objForm[k]) ? objForm[k] : ['']
                    return (
                      <div key={k} className="nif-field-group">
                        <div className="nif-field-header">
                          <label className="nif-label">{k}</label>
                          <div className="nif-type">{t}</div>
                        </div>
                        <ArraySubFields
                          values={rows}
                          onChange={(v) => setObjForm(f => ({ ...f, [k]: v }))}
                        />
                      </div>
                    )
                  }

                  /* Scalar field — single input */
                  return (
                    <div key={k} className="nif-row">
                      <label className="nif-label">{k}</label>
                      <div className="nif-type">{t}</div>
                      <FieldInput
                        type={t}
                        value={objForm[k] ?? defaultFor(t)}
                        onChange={(v) => setObjForm(f => ({ ...f, [k]: v }))}
                      />
                    </div>
                  )
                })}
              </div>

              <button className="nif-submit" onClick={handleAddObject}>
                Add item
              </button>
            </>
          )}

          {/* ══ Array of primitives / empty array ══ */}
          {(mode === 'array-primitives' || mode === 'array-empty') && (
            <div className="nif-single-row">
              <input
                className="nif-input"
                type={primitiveType === 'number' ? 'number' : 'text'}
                placeholder="value"
                value={primVal}
                onChange={(e) => setPrimVal(e.target.value)}
                onKeyDown={onKeyDown(handleAddPrimitive)}
                spellCheck={false}
              />
              <button className="nif-submit" onClick={handleAddPrimitive}>
                Add item
              </button>
            </div>
          )}

          {/* ══ Plain object ══ */}
          {mode === 'object' && (
            <div className="nif-single-row">
              <input
                className="nif-input nif-input--key"
                type="text"
                placeholder="key"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                onKeyDown={onKeyDown(handleAddField)}
                spellCheck={false}
              />
              <input
                className="nif-input"
                type="text"
                placeholder="value (JSON or string)"
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                onKeyDown={onKeyDown(handleAddField)}
                spellCheck={false}
              />
              <button className="nif-submit" onClick={handleAddField}>
                Add field
              </button>
            </div>
          )}

        </div>
      )}

      <div className="nif-divider" />
    </div>
  )
}
