import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  featuredCert,
  metrics,
  profile,
  projects,
  skillDomains,
  timeline,
  trainingList,
} from './data/portfolioData.js'
import { Icon } from './components/Icons.jsx'
import NetworkCanvas from './components/NetworkCanvas.jsx'
import AgentSocDiagram from './components/AgentSocDiagram.jsx'
import TerminalConsole from './components/TerminalConsole.jsx'
import ProjectModal from './components/ProjectModal.jsx'
import CommandPalette from './components/CommandPalette.jsx'

const BASE = import.meta.env.BASE_URL
const FILTERS = ['All', 'AI + SOC', 'SOC', 'Security testing', 'Networking']

function CountUpMetric({ metric, trigger }) {
  const [val, setVal] = useState(0)

  useEffect(() => {
    if (!trigger) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setVal(metric.value)
      return undefined
    }
    const duration = 1100
    const start = performance.now()
    let raf = null

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setVal(Math.round(eased * metric.value))
      if (t < 1) raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [metric.value, trigger])

  return (
    <div className="metric-card">
      <div className="metric-value">
        {metric.prefix || ''}
        {val}
        {metric.suffix || ''}
      </div>
      <strong>{metric.label}</strong>
      <span>{metric.detail}</span>
    </div>
  )
}

export default function App() {
  const [light, setLight] = useState(() => {
    try {
      return window.localStorage.getItem('si-theme') === 'light'
    } catch {
      return false
    }
  })
  const [filter, setFilter] = useState('All')
  const [skillFilter, setSkillFilter] = useState('all')
  const [skillQuery, setSkillQuery] = useState('')
  const [selectedProject, setSelectedProject] = useState(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)
  const [activeNav, setActiveNav] = useState('top')
  const [toast, setToast] = useState(null)
  const [roleIdx, setRoleIdx] = useState(0)
  const [metricsVisible, setMetricsVisible] = useState(false)
  const [emailCopied, setEmailCopied] = useState(false)

  const metricsRef = useRef(null)
  const toastTimerRef = useRef(null)

  const showToast = useCallback((message) => {
    setToast(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const copyText = useCallback(
    async (text, label) => {
      try {
        await navigator.clipboard.writeText(text)
        showToast(`${label} copied to clipboard`)
      } catch {
        const el = document.createElement('textarea')
        el.value = text
        el.style.position = 'fixed'
        el.style.opacity = '0'
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
        showToast(`${label} copied`)
      }
    },
    [showToast]
  )

  const copyEmail = useCallback(() => {
    copyText(profile.email, 'Email address')
    setEmailCopied(true)
    window.setTimeout(() => setEmailCopied(false), 1800)
  }, [copyText])

  const toggleTheme = useCallback(() => {
    setLight((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem('si-theme', next ? 'light' : 'dark')
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  const jumpTo = useCallback((selector) => {
    const el = document.querySelector(selector)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f4f7f5' : '#06090f')
  }, [light])

  // Cycling hero role subtitle
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const id = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % profile.roles.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [])

  // Keyboard shortcut Ctrl+K / Cmd+K for command palette
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Scroll progress + active nav tracking
  useEffect(() => {
    const sections = ['top', 'about', 'architecture', 'projects', 'skills', 'credentials', 'contact']
    const onScroll = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0)

      let current = 'top'
      for (const id of sections) {
        const el = document.getElementById(id)
        if (!el) continue
        if (window.scrollY >= el.offsetTop - 160) current = id
      }
      setActiveNav(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Count-up trigger for metrics strip
  useEffect(() => {
    const el = metricsRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMetricsVisible(true)
      return undefined
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMetricsVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Subtle reveal-on-scroll animation
  useEffect(() => {
    const nodes = document.querySelectorAll('.reveal')
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('in-view'))
      return undefined
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            obs.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    )
    nodes.forEach((n) => obs.observe(n))
    return () => obs.disconnect()
  }, [])

  const onSpotlightMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const shownProjects = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.kind === filter)),
    [filter]
  )

  const projectCounts = useMemo(() => {
    const counts = { All: projects.length }
    for (const p of projects) counts[p.kind] = (counts[p.kind] || 0) + 1
    return counts
  }, [])

  const visibleSkillDomains = useMemo(() => {
    const q = skillQuery.trim().toLowerCase()
    return skillDomains
      .filter((d) => skillFilter === 'all' || d.id === skillFilter)
      .map((d) => {
        if (!q) return d
        const matchesDomain = d.name.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q)
        const matchingItems = d.items.filter((i) => i.toLowerCase().includes(q))
        return { ...d, items: matchesDomain ? d.items : matchingItems }
      })
      .filter((d) => d.items.length > 0)
  }, [skillFilter, skillQuery])

  const paletteActions = useMemo(
    () => [
      { id: 'nav-about', label: 'Go to About & Terminal', group: 'Navigate', icon: 'terminal', keywords: 'about profile shell', run: () => jumpTo('#about') },
      { id: 'nav-arch', label: 'AgentSOC-X Pipeline', group: 'Navigate', icon: 'cpu', keywords: 'architecture diagram ai soc', run: () => jumpTo('#architecture') },
      { id: 'nav-projects', label: 'Selected Projects', group: 'Navigate', icon: 'shield', keywords: 'work labs portfolio', run: () => jumpTo('#projects') },
      { id: 'nav-skills', label: 'Skills & Toolkit', group: 'Navigate', icon: 'network', keywords: 'wazuh splunk bgp ospf tools', run: () => jumpTo('#skills') },
      { id: 'nav-creds', label: 'Certification & Timeline', group: 'Navigate', icon: 'award', keywords: 'nsda education training', run: () => jumpTo('#credentials') },
      { id: 'nav-contact', label: 'Contact & Socials', group: 'Navigate', icon: 'mail', keywords: 'email linkedin github hire', run: () => jumpTo('#contact') },
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        label: `Inspect: ${p.title}`,
        group: 'Case Study',
        icon: p.icon,
        keywords: `${p.kind} ${p.skills.join(' ')}`,
        run: () => setSelectedProject(p),
      })),
      { id: 'act-email', label: 'Copy Email Address', group: 'Action', icon: 'copy', keywords: profile.email, run: copyEmail },
      {
        id: 'act-cv',
        label: 'Open CV (PDF)',
        group: 'Action',
        icon: 'file',
        keywords: 'resume download pdf',
        run: () => window.open(`${BASE}Sofikul_Islam_CV.pdf`, '_blank', 'noreferrer'),
      },
      {
        id: 'act-theme',
        label: `Switch to ${light ? 'Dark' : 'Light'} Mode`,
        group: 'Action',
        icon: light ? 'moon' : 'sun',
        keywords: 'theme appearance color',
        run: toggleTheme,
      },
    ],
    [jumpTo, copyEmail, light, toggleTheme]
  )

  const navItems = [
    ['about', 'About'],
    ['architecture', 'AgentSOC-X'],
    ['projects', 'Projects'],
    ['skills', 'Skills'],
    ['credentials', 'Background'],
    ['contact', 'Contact'],
  ]

  return (
    <div className={`site ${light ? 'light' : ''}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <div className="ambient" aria-hidden="true">
        <div className="glow glow-a" />
        <div className="glow glow-b" />
        <div className="grid-bg" />
      </div>

      <header className="nav-wrap">
        <nav className="nav" aria-label="Main navigation">
          <a className="brand" href="#top">
            <span className="brand-mark">{profile.initials}</span>
            <span className="brand-text">
              <strong>SOFIKUL ISLAM</strong>
              <small>SOC · AI · NET</small>
            </span>
          </a>

          <div className="navlinks d-none d-lg-flex">
            {navItems.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className={activeNav === id ? 'active' : ''}
              >
                {label}
              </a>
            ))}
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="mobile-nav-toggle d-inline-flex d-lg-none"
              data-bs-toggle="offcanvas"
              data-bs-target="#mobileNavigation"
              aria-controls="mobileNavigation"
              aria-label="Open navigation menu"
            >
              <span />
              <span />
              <span />
            </button>
            <button
              type="button"
              className="cmd-trigger"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
            >
              <Icon name="search" size={14} />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              type="button"
              className="theme-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${light ? 'dark' : 'light'} theme`}
              title={`Switch to ${light ? 'dark' : 'light'} theme`}
            >
              <Icon name={light ? 'moon' : 'sun'} size={16} />
            </button>
          </div>
        </nav>
        <div className="scroll-rail" aria-hidden="true">
          <span style={{ width: `${scrollPct}%` }} />
        </div>
      </header>

      <div
        className="offcanvas offcanvas-end mobile-nav-panel"
        tabIndex="-1"
        id="mobileNavigation"
        aria-labelledby="mobileNavigationTitle"
      >
        <div className="offcanvas-header">
          <div>
            <span className="mono-tag">SITE NAVIGATION</span>
            <h2 className="offcanvas-title" id="mobileNavigationTitle">Explore sections</h2>
          </div>
          <button
            type="button"
            className="mobile-nav-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close navigation menu"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="offcanvas-body">
          <nav className="mobile-nav-links" aria-label="Mobile navigation">
            {navItems.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className={activeNav === id ? 'active' : ''}
                data-bs-dismiss="offcanvas"
              >
                <span>{label}</span>
                <Icon name="arrowUpRight" size={14} />
              </a>
            ))}
          </nav>
        </div>
      </div>

      <main id="main">
        {/* HERO */}
        <section className="hero" id="top">
          <NetworkCanvas light={light} />

          <div className="hero-inner row g-4">
            <div className="hero-copy col-12 col-lg-7">
              <div className="eyebrow">
                <span className="pulse-dot" aria-hidden="true" />
                <span>DHAKA, BANGLADESH</span>
                <span className="sep">/</span>
                <span className="eyebrow-accent">OPEN TO OPPORTUNITIES</span>
              </div>

              <h1>
                Security-minded.
                <br />
                <span className="gradient-text">Systems-focused.</span>
              </h1>

              <div className="role-ticker" aria-live="polite">
                <Icon name="spark" size={15} />
                <span>{profile.roles[roleIdx]}</span>
              </div>

              <p className="lead">
                I investigate, monitor, and engineer across <strong>cybersecurity</strong>,{' '}
                <strong>network infrastructure</strong>, and <strong>IT support</strong> — with a
                growing focus on locally hosted, human-supervised <strong>AI-assisted SOC</strong>{' '}
                platforms.
              </p>

              <div className="actions">
                <a className="btn primary" href="#projects">
                  <span>Explore my work</span>
                  <Icon name="arrowDown" size={16} />
                </a>
                <a
                  className="btn secondary"
                  href={`${BASE}Sofikul_Islam_CV.pdf`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon name="file" size={15} />
                  <span>View CV</span>
                  <Icon name="arrowUpRight" size={14} />
                </a>
                <button type="button" className="btn ghost" onClick={copyEmail}>
                  <Icon name={emailCopied ? 'check' : 'copy'} size={15} />
                  <span>{emailCopied ? 'Copied!' : 'Copy email'}</span>
                </button>
              </div>

              <div className="hero-meta-links">
                <a href={`mailto:${profile.email}`}>
                  <Icon name="mail" size={14} />
                  <span>{profile.email}</span>
                </a>
                <a href="https://github.com/Sofikulsuvo" target="_blank" rel="noreferrer">
                  <Icon name="github" size={14} />
                  <span>GitHub</span>
                  <Icon name="arrowUpRight" size={12} />
                </a>
                <a href="https://www.linkedin.com/in/sofikulislam09/" target="_blank" rel="noreferrer">
                  <Icon name="linkedin" size={14} />
                  <span>LinkedIn</span>
                  <Icon name="arrowUpRight" size={12} />
                </a>
              </div>
            </div>

            <div className="hero-visual col-12 col-lg-5">
              <div className="dossier-card">
                <span className="corner tl" aria-hidden="true" />
                <span className="corner tr" aria-hidden="true" />
                <span className="corner bl" aria-hidden="true" />
                <span className="corner br" aria-hidden="true" />

                <div className="dossier-top">
                  <span className="mono-tag">01 // ANALYST PROFILE</span>
                  <span className="live-pill">
                    <i /> ACTIVE
                  </span>
                </div>

                <div className="portrait-stage">
                  <div className="orbit orbit-outer" aria-hidden="true" />
                  <div className="orbit orbit-inner" aria-hidden="true" />
                  <div className="portrait-ring">
                    <img
                      src={`${BASE}photo.jpg`}
                      alt="Portrait of Sofikul Islam"
                      width="320"
                      height="320"
                    />
                  </div>
                </div>

                <div className="float-chip chip-a">
                  <Icon name="shield" size={14} />
                  <span>Wazuh · Splunk</span>
                </div>
                <div className="float-chip chip-b">
                  <Icon name="cpu" size={14} />
                  <span>Ollama + MCP</span>
                </div>
                <div className="float-chip chip-c">
                  <Icon name="award" size={14} />
                  <span>NSDA Level 4</span>
                </div>

                <div className="dossier-foot">
                  <div>
                    <small>PRIMARY FOCUS</small>
                    <strong>Defense · AI-SOC · Networks</strong>
                  </div>
                  <div className="coords">{profile.coords}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="metrics-strip" ref={metricsRef}>
            {metrics.map((m) => (
              <CountUpMetric key={m.label} metric={m} trigger={metricsVisible} />
            ))}
          </div>
        </section>

        {/* ABOUT + INTERACTIVE TERMINAL */}
        <section className="section reveal" id="about">
          <div className="section-head">
            <div>
              <span className="kicker">01 — ABOUT &amp; CONSOLE</span>
              <h2>Connecting the layers.</h2>
            </div>
            <p>
              From endpoint telemetry to packet headers, I focus on understanding what happened,
              why it matters, and what action to verify next.
            </p>
          </div>

          <div className="row g-4 align-items-start about-grid">
            <div className="col-12 col-xl-7 about-copy">
              <p className="about-lead">{profile.summary}</p>

              <div className="row g-3 pillar-row">
                <div className="col-12 col-md-4">
                  <article className="pillar-card h-100" onMouseMove={onSpotlightMove}>
                    <Icon name="shield" size={20} />
                    <h3>Blue &amp; Red Team</h3>
                    <p>SIEM detection, MITRE ATT&amp;CK labs, alert tuning, and authorized pentesting practice.</p>
                  </article>
                </div>
                <div className="col-12 col-md-4">
                  <article className="pillar-card h-100" onMouseMove={onSpotlightMove}>
                    <Icon name="cpu" size={20} />
                    <h3>AI-Assisted SOC</h3>
                    <p>Local LLMs (Ollama), MCP tool workflows, and human-approved containment pipelines.</p>
                  </article>
                </div>
                <div className="col-12 col-md-4">
                  <article className="pillar-card h-100" onMouseMove={onSpotlightMove}>
                    <Icon name="network" size={20} />
                    <h3>Networks &amp; Support</h3>
                    <p>OSPF, BGP basics, VLANs, SNMP observability, PCAP analysis, and hardware diagnostics.</p>
                  </article>
                </div>
              </div>

              <div className="learning-bar d-flex flex-wrap align-items-center gap-3">
                <span className="mono-tag">CURRENTLY LEARNING</span>
                <div className="chip-row">
                  {profile.currentlyLearning.map((item) => (
                    <span key={item} className="pill-accent">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="lang-inline">
                  {profile.languages.map((l) => (
                    <span key={l.name}>
                      <strong>{l.name}</strong> ({l.level})
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-12 col-xl-5 about-terminal">
              <TerminalConsole
                onCopyEmail={copyEmail}
                onToggleTheme={toggleTheme}
                onJump={jumpTo}
              />
            </div>
          </div>
        </section>

        {/* FLAGSHIP AGENTSOC-X INTERACTIVE ARCHITECTURE */}
        <section className="section reveal" id="architecture">
          <div className="section-head">
            <div>
              <span className="kicker">02 — FLAGSHIP ARCHITECTURE</span>
              <h2>Inside AgentSOC-X.</h2>
            </div>
            <p>
              Click any stage in the pipeline to trace how Wazuh alerts move from ingestion to
              local LLM reasoning and human-approved response.
            </p>
          </div>
          <AgentSocDiagram />
        </section>

        {/* PROJECTS */}
        <section className="section reveal" id="projects">
          <div className="section-head">
            <div>
              <span className="kicker">03 — SELECTED WORK</span>
              <h2>Projects with purpose.</h2>
            </div>
            <p>
              Filter by domain or open any card for a structured case-study breakdown with tools
              and lab outcomes.
            </p>
          </div>

          <div className="filter-bar" role="group" aria-label="Filter projects by category">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-pill ${filter === f ? 'active' : ''}`}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                <span>{f}</span>
                <small>{projectCounts[f] || 0}</small>
              </button>
            ))}
          </div>

          <div className="projects-grid">
            {shownProjects.map((p, idx) => {
              const isFeatured = filter === 'All' && idx === 0
              return (
                <article
                  key={p.id}
                  className={`project-card spotlight ${isFeatured ? 'featured' : ''}`}
                  onMouseMove={onSpotlightMove}
                >
                  <div className="project-card-top">
                    <div className="project-icon-wrap">
                      <Icon name={p.icon} size={19} />
                    </div>
                    <div className="project-badges">
                      <span className="mono-num">
                        {String(projects.indexOf(p) + 1).padStart(2, '0')}
                      </span>
                      <span className="pill-accent">{p.kind}</span>
                    </div>
                  </div>

                  <p className="project-sub">{p.sub}</p>
                  <h3>{p.title}</h3>
                  <p className="project-desc">{p.desc}</p>

                  <div className="project-metric-pill">
                    <Icon name="activity" size={13} />
                    <span>{p.metric}</span>
                  </div>

                  <ul className="project-bullets">
                    {p.bullets.slice(0, isFeatured ? 4 : 3).map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>

                  <div className="project-foot">
                    <div className="chip-row compact">
                      {p.skills.slice(0, isFeatured ? 9 : 6).map((s) => (
                        <span key={s} className="tech-chip">
                          {s}
                        </span>
                      ))}
                      {!isFeatured && p.skills.length > 6 && (
                        <span className="tech-chip more">+{p.skills.length - 6}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="inspect-btn"
                      onClick={() => setSelectedProject(p)}
                    >
                      <span>Inspect case study</span>
                      <Icon name="arrowRight" size={14} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* SKILLS */}
        <section className="section reveal" id="skills">
          <div className="section-head">
            <div>
              <span className="kicker">04 — TECHNICAL TOOLKIT</span>
              <h2>Skills in practice.</h2>
            </div>
            <p>
              Hands-on capabilities spanning security operations, offensive labs, local AI
              workflows, enterprise networking, and hardware support.
            </p>
          </div>

          <div className="skills-toolbar">
            <div className="filter-bar" role="group" aria-label="Filter skill domains">
              <button
                type="button"
                className={`filter-pill ${skillFilter === 'all' ? 'active' : ''}`}
                aria-pressed={skillFilter === 'all'}
                onClick={() => setSkillFilter('all')}
              >
                All domains
              </button>
              {skillDomains.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`filter-pill ${skillFilter === d.id ? 'active' : ''}`}
                  aria-pressed={skillFilter === d.id}
                  onClick={() => setSkillFilter(d.id)}
                >
                  {d.short}
                </button>
              ))}
            </div>

            <div className="skill-search">
              <Icon name="search" size={14} />
              <input
                type="search"
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="Find a tool (Wazuh, BGP, Burp...)"
                aria-label="Search skills and tools"
              />
            </div>
          </div>

          {visibleSkillDomains.length === 0 ? (
            <div className="empty-state">
              No skills matched &ldquo;{skillQuery}&rdquo;. Clear the search to see all 6 domains.
            </div>
          ) : (
            <div className="skills-grid">
              {visibleSkillDomains.map((domain) => (
                <article
                  key={domain.id}
                  className={`skill-card spotlight tone-${domain.color}`}
                  onMouseMove={onSpotlightMove}
                >
                  <div className="skill-card-head">
                    <div className="skill-icon">
                      <Icon name={domain.icon} size={18} />
                    </div>
                    <span className="mono-num">{domain.items.length} TOOLS</span>
                  </div>
                  <h3>{domain.name}</h3>
                  <p>{domain.desc}</p>
                  <div className="chip-row">
                    {domain.items.map((item) => (
                      <span key={item} className="tech-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* CREDENTIALS & TIMELINE */}
        <section className="section reveal" id="credentials">
          <div className="section-head">
            <div>
              <span className="kicker">05 — BACKGROUND &amp; CREDENTIALS</span>
              <h2>Certified, trained &amp; active.</h2>
            </div>
            <p>
              Verified certification, structured security &amp; networking training, academic
              foundation, and community leadership.
            </p>
          </div>

          <div className="background-grid">
            <div className="creds-col">
              <article className="cert-hero spotlight" onMouseMove={onSpotlightMove}>
                <div className="cert-hero-top">
                  <span className="cert-seal">
                    <Icon name="award" size={22} />
                  </span>
                  <span className="pill-accent">{featuredCert.badge}</span>
                </div>
                <h3>{featuredCert.title}</h3>
                <p>{featuredCert.issuer}</p>
                <div className="cert-reg-row">
                  <code>Reg. {featuredCert.regId}</code>
                  <button
                    type="button"
                    className="mini-copy"
                    onClick={() => copyText(featuredCert.regId, 'Registration ID')}
                  >
                    <Icon name="copy" size={13} />
                    <span>Copy ID</span>
                  </button>
                </div>
              </article>

              <div className="training-stack">
                {trainingList.map((t) => (
                  <article key={t.title} className="training-item">
                    <div className="training-check" aria-hidden="true">
                      <Icon name="check" size={14} />
                    </div>
                    <div>
                      <div className="training-meta">
                        <span>{t.tag}</span>
                      </div>
                      <h4>{t.title}</h4>
                      <p>{t.org}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="timeline-col">
              <span className="mono-tag">EDUCATION, LEADERSHIP &amp; COMMUNITY</span>
              <div className="timeline">
                {timeline.map((item) => (
                  <article key={`${item.period}-${item.role}`} className="tl-item">
                    <span className="tl-dot" aria-hidden="true" />
                    <div className="tl-head">
                      <span className="tl-period">{item.period}</span>
                      <span className="tl-kind">{item.kind}</span>
                    </div>
                    <h4>{item.role}</h4>
                    <p className="tl-org">{item.org}</p>
                    <p className="tl-detail">{item.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact-section reveal" id="contact">
          <div className="contact-card">
            <div className="radar-rings" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <div className="contact-inner">
              <span className="kicker">06 — CONTACT</span>
              <h2>
                Let&apos;s build something
                <br />
                <span className="gradient-text">useful and secure.</span>
              </h2>
              <p className="contact-lead">
                Open to cybersecurity, SOC analyst, network engineering, and IT support
                opportunities — on-site in Dhaka or remote.
              </p>

              <div className="actions">
                <a className="btn primary" href={`mailto:${profile.email}`}>
                  <Icon name="mail" size={16} />
                  <span>Email me</span>
                  <Icon name="arrowUpRight" size={14} />
                </a>
                <button type="button" className="btn secondary" onClick={copyEmail}>
                  <Icon name={emailCopied ? 'check' : 'copy'} size={15} />
                  <span>{emailCopied ? 'Copied!' : profile.email}</span>
                </button>
                <a
                  className="btn ghost"
                  href={`${BASE}Sofikul_Islam_CV.pdf`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon name="file" size={15} />
                  <span>Open CV</span>
                  <Icon name="arrowUpRight" size={14} />
                </a>
              </div>

              <div className="social-grid">
                {profile.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="social-card"
                    onMouseMove={onSpotlightMove}
                  >
                    <div className="social-top">
                      <Icon name={s.icon} size={18} />
                      <Icon name="arrowUpRight" size={15} className="social-arrow" />
                    </div>
                    <strong>{s.label}</strong>
                    <span className="social-handle">{s.handle}</span>
                    <small>{s.desc}</small>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-mark sm">{profile.initials}</span>
          <strong>SOFIKUL ISLAM</strong>
        </div>
        <span className="footer-mid">
          Cybersecurity · AI-Assisted SOC · Network Engineering · IT Support
        </span>
        <div className="footer-right">
          <button type="button" className="footer-link" onClick={() => setPaletteOpen(true)}>
            <Icon name="command" size={13} />
            <span>Command Palette</span>
          </button>
          <a href="#top" className="footer-link">
            Back to top ↑
          </a>
        </div>
      </footer>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        actions={paletteActions}
      />

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        <Icon name="check" size={15} />
        <span>{toast}</span>
      </div>
    </div>
  )
}
