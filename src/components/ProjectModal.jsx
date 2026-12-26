import { useEffect } from 'react'
import { Icon } from './Icons.jsx'

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-project-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div className="modal-badge-row">
            <span className="pill-accent">{project.kind}</span>
            <span className="pill-muted">{project.metric}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close case study"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <p className="modal-sub">{project.sub}</p>
        <h3 id="modal-project-title" className="modal-title">{project.title}</h3>
        <p className="modal-overview">{project.overview}</p>

        <div className="modal-highlights">
          {project.highlights.map((h) => (
            <div key={h.k} className="modal-stat">
              <span>{h.k}</span>
              <strong>{h.v}</strong>
            </div>
          ))}
        </div>

        <div className="modal-section">
          <h4>Key Work &amp; Reported Outcomes</h4>
          <ul>
            {project.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>

        <div className="modal-section">
          <h4>Tools &amp; Concepts Applied</h4>
          <div className="chip-row">
            {project.skills.map((s) => (
              <span key={s} className="tech-chip">{s}</span>
            ))}
          </div>
        </div>

        <div className="modal-foot">
          {project.demoUrl && (
            <a className="btn secondary" href={project.demoUrl} target="_blank" rel="noreferrer">
              View Live Demo
            </a>
          )}
          {project.repoUrl && (
            <a className="btn secondary" href={project.repoUrl} target="_blank" rel="noreferrer">
              View Source
            </a>
          )}
          <button type="button" className="btn primary" onClick={onClose}>
            Done Reading
          </button>
        </div>
      </div>
    </div>
  )
}
