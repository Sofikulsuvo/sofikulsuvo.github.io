import { useEffect, useState } from 'react'
import { agentSocPipeline } from '../data/portfolioData.js'
import { Icon } from './Icons.jsx'

export default function AgentSocDiagram() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  useEffect(() => {
    if (!autoPlay) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % agentSocPipeline.length)
    }, 3400)
    return () => window.clearInterval(timer)
  }, [autoPlay])

  const active = agentSocPipeline[activeIndex]

  const selectStage = (idx) => {
    setAutoPlay(false)
    setActiveIndex(idx)
  }

  return (
    <div className="soc-diagram" aria-label="AgentSOC-X interactive pipeline">
      <div className="soc-diagram-head">
        <div className="soc-diagram-title">
          <span className="pulse-dot" aria-hidden="true" />
          <span>AGENTSOC-X LIVE ARCHITECTURE FLOW</span>
        </div>
        <button
          type="button"
          className="soc-autoplay"
          onClick={() => setAutoPlay((v) => !v)}
          aria-pressed={autoPlay}
        >
          {autoPlay ? 'Auto-cycling · Pause' : 'Paused · Resume'}
        </button>
      </div>

      <div className="soc-stages" role="tablist" aria-label="Pipeline stages">
        {agentSocPipeline.map((stage, idx) => {
          const isActive = idx === activeIndex
          const isPassed = idx < activeIndex
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`soc-panel-${stage.id}`}
              className={`soc-stage ${isActive ? 'active' : ''} ${isPassed ? 'passed' : ''}`}
              onClick={() => selectStage(idx)}
            >
              <div className="soc-stage-top">
                <span className="soc-step">{stage.step}</span>
                <span className="soc-tag">{stage.tag}</span>
              </div>
              <div className="soc-icon">
                <Icon name={stage.icon} size={18} />
              </div>
              <strong>{stage.title}</strong>
              <small>{stage.short}</small>
              {idx < agentSocPipeline.length - 1 && (
                <span className="soc-connector" aria-hidden="true">
                  <i />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div
        className="soc-detail"
        id={`soc-panel-${active.id}`}
        role="tabpanel"
        aria-live="polite"
      >
        <div className="soc-detail-main">
          <div className="soc-detail-meta">
            <span>STAGE {active.step} / 06</span>
            <span>·</span>
            <span>{active.tag}</span>
          </div>
          <h4>{active.title} — {active.short}</h4>
          <p>{active.summary}</p>
          <ul>
            {active.details.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="soc-detail-side">
          <span className="mini-label">STACK AT THIS STAGE</span>
          <div className="soc-chips">
            {active.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="soc-controls">
            <button
              type="button"
              onClick={() =>
                selectStage((activeIndex - 1 + agentSocPipeline.length) % agentSocPipeline.length)
              }
              aria-label="Previous pipeline stage"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={() => selectStage((activeIndex + 1) % agentSocPipeline.length)}
              aria-label="Next pipeline stage"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
