import { useEffect, useRef, useState } from 'react'
import { featuredCert, profile, quickCommands } from '../data/portfolioData.js'
import { Icon } from './Icons.jsx'

const INITIAL_LINES = [
  {
    type: 'system',
    text: 'AgentSOC-X Portfolio Shell v2.6 · Type "help" or click any command chip below.',
  },
  { type: 'cmd', text: 'whoami' },
  {
    type: 'output',
    lines: [
      'Sofikul Islam — B.Sc. ICE (East West University, 2026)',
      'Focus   : Cybersecurity (Blue & Red Team) · AI-SOC · Network Engineering',
      'Location: Dhaka 1203, Bangladesh (UTC+6)',
      'Status  : Open to SOC, Cybersecurity, Network & IT Support roles',
    ],
  },
]

export default function TerminalConsole({ onCopyEmail, onToggleTheme, onJump }) {
  const [entries, setEntries] = useState(INITIAL_LINES)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState(['whoami'])
  const [histIdx, setHistIdx] = useState(-1)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [entries])

  const execute = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase()
    if (!cmd) return

    setHistory((prev) => [cmd, ...prev.slice(0, 19)])
    setHistIdx(-1)

    if (cmd === 'clear') {
      setEntries([{ type: 'system', text: 'Terminal cleared. Type "help" for available commands.' }])
      return
    }

    let response = null
    switch (cmd) {
      case 'help':
        response = {
          type: 'output',
          lines: [
            'Available commands:',
            '  whoami     → Profile summary & availability',
            '  agentsoc   → AgentSOC-X architecture breakdown',
            '  mitre      → SOC & adversary simulation metrics',
            '  skills     → Core security, AI & networking stack',
            '  certs      → NSDA certification & training highlights',
            '  contact    → Email, LinkedIn, GitHub, THM, HTB',
            '  theme      → Toggle dark / light theme',
            '  projects   → Jump to Selected Work section',
            '  clear      → Clear terminal history',
          ],
        }
        break
      case 'whoami':
        response = {
          type: 'output',
          lines: [
            `${profile.name} · ${profile.location}`,
            'Role focus : SOC / Blue Team · Pentesting (L4) · Networking · IT Support',
            'Education  : B.Sc. Information & Communications Engineering (EWU, 2026)',
            'Learning   : AWS · Docker',
            'Languages  : Bengali (native), English (professional)',
          ],
        }
        break
      case 'agentsoc':
        response = {
          type: 'accent',
          lines: [
            '[AgentSOC-X] AI Multi-Agent SOC Platform',
            '  01. Ingest   : Wazuh alerts (Linux & Windows endpoints)',
            '  02. Enrich   : VirusTotal + AbuseIPDB + MITRE ATT&CK',
            '  03. Analyze  : ML risk scoring + graph analysis + ChromaDB',
            '  04. Reason   : Local Ollama (Llama 3.2) + MCP tool workflows',
            '  05. Control  : Human-in-the-loop approval before block/disable',
            '  06. Deliver  : FastAPI · SQLite · Streamlit · WhatsApp alerts',
          ],
        }
        break
      case 'mitre':
        response = {
          type: 'output',
          lines: [
            '[SOC & Threat Detection Lab · Wazuh + Splunk]',
            '  • 5+ Linux & Windows endpoints instrumented',
            '  • 30+ controlled adversary simulations mapped to MITRE ATT&CK',
            '    (phishing, brute force, malware execution)',
            '  • ~30% reduction in false-positive alerts (CV-reported)',
            '  • 500MB+ network traffic inspected for C2 & payloads',
          ],
        }
        break
      case 'skills':
        response = {
          type: 'output',
          lines: [
            'Blue Team  : Wazuh, Splunk, Sysmon, Procmon, Regshot, MITRE ATT&CK',
            'Red Team   : OWASP Top 10, AD Attacks, Burp Suite, Nmap, Metasploit',
            'AI / Auto  : Ollama (Llama 3.2), MCP, ChromaDB, FastAPI, Python, Bash',
            'Networking : TCP/IP, VLANs (802.1Q), OSPF, BGP basics, GNS3, Zabbix',
            'IT/Systems : AD users, PC/hardware repair, Linux CLI, GPON/fiber',
          ],
        }
        break
      case 'certs':
        response = {
          type: 'accent',
          lines: [
            `[CERT] ${featuredCert.title}`,
            `       ${featuredCert.issuer}`,
            `       Reg: ${featuredCert.regId}`,
            '[LABS] CompTIA A+, CCNA (200-301) & MTCNA (One Sky Communication Ltd)',
            '       Cisco CyberOps Associate · TryHackMe SOC Level 1',
            '       zSecurity Practical Courses (Udemy)',
          ],
        }
        break
      case 'contact':
        onCopyEmail()
        response = {
          type: 'output',
          lines: [
            `Email    : ${profile.email}  (copied to clipboard)`,
            'LinkedIn : linkedin.com/in/sofikulislam09/',
            'GitHub   : github.com/Sofikulsuvo',
            'THM      : tryhackme.com/p/s0fikul',
          ],
        }
        break
      case 'theme':
        onToggleTheme()
        response = { type: 'system', text: 'Theme preference switched.' }
        break
      case 'projects':
        onJump('#projects')
        response = { type: 'system', text: 'Scrolling to #projects...' }
        break
      default:
        response = {
          type: 'error',
          text: `Command not found: "${cmd}". Try "help", "agentsoc", "mitre", "skills", or "contact".`,
        }
    }

    setEntries((prev) => [...prev, { type: 'cmd', text: rawCmd.trim() }, response])
  }

  const onSubmit = (e) => {
    e.preventDefault()
    execute(input)
    setInput('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (history.length === 0) return
      const next = Math.min(history.length - 1, histIdx + 1)
      setHistIdx(next)
      setInput(history[next])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx <= 0) {
        setHistIdx(-1)
        setInput('')
        return
      }
      const next = histIdx - 1
      setHistIdx(next)
      setInput(history[next])
    }
  }

  return (
    <div className="term-shell" onClick={() => inputRef.current?.focus()}>
      <div className="term-chrome d-flex flex-wrap align-items-center">
        <div className="term-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="term-title">
          <Icon name="terminal" size={14} />
          <span>sofikul@soc-lab: ~/portfolio</span>
        </div>
        <span className="term-status">ONLINE · READ-ONLY</span>
      </div>

      <div className="term-body" ref={bodyRef} role="log" aria-live="polite" aria-label="Interactive portfolio terminal output">
        {entries.map((entry, idx) => {
          if (entry.type === 'cmd') {
            return (
              <div key={idx} className="term-line cmd">
                <span className="term-prompt">sofikul@soc-lab:~$</span>
                <span>{entry.text}</span>
              </div>
            )
          }
          if (entry.type === 'system' || entry.type === 'error') {
            return (
              <div key={idx} className={`term-line ${entry.type}`}>
                {entry.text}
              </div>
            )
          }
          return (
            <div key={idx} className={`term-block ${entry.type}`}>
              {entry.lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )
        })}
      </div>

      <form className="term-input-row" onSubmit={onSubmit}>
        <label htmlFor="soc-term-input" className="term-prompt">
          sofikul@soc-lab:~$
        </label>
        <input
          ref={inputRef}
          id="soc-term-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="type a command (help, agentsoc, skills...)"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" className="term-run">
          Run
        </button>
      </form>

      <div className="term-quick d-flex flex-wrap" role="group" aria-label="Quick terminal commands">
        <span>TRY:</span>
        {quickCommands.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              execute(cmd)
            }}
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  )
}
