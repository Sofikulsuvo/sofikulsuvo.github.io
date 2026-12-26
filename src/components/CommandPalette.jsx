import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icons.jsx'

export default function CommandPalette({ open, onClose, actions }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.keywords && a.keywords.toLowerCase().includes(q))
    )
  }, [actions, query])

  useEffect(() => {
    if (!open) return undefined
    setQuery('')
    setActive(0)
    const id = window.setTimeout(() => inputRef.current?.focus(), 20)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
      } else if (e.key === 'Enter' && filtered[active]) {
        e.preventDefault()
        filtered[active].run()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, filtered, active])

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!open) return null

  return (
    <div className="palette-backdrop" role="presentation" onClick={onClose}>
      <div
        className="palette-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="palette-input-wrap">
          <Icon name="search" size={16} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, open project, copy email, toggle theme..."
            aria-label="Search commands"
          />
          <kbd>ESC</kbd>
        </div>
        <div className="palette-list" role="listbox">
          {filtered.length === 0 ? (
            <div className="palette-empty">No matching actions found.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === active}
                className={`palette-item ${idx === active ? 'active' : ''}`}
                onMouseEnter={() => setActive(idx)}
                onClick={() => {
                  item.run()
                  onClose()
                }}
              >
                <span className="palette-icon">
                  <Icon name={item.icon} size={15} />
                </span>
                <span className="palette-label">{item.label}</span>
                <span className="palette-group">{item.group}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
