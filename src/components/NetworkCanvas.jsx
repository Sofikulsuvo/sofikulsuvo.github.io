import { useEffect, useRef } from 'react'

export default function NetworkCanvas({ light }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = null
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const pointer = { x: -9999, y: -9999 }
    const nodes = []

    const resize = () => {
      const parent = canvas.parentElement
      width = parent ? parent.clientWidth : window.innerWidth
      height = parent ? parent.clientHeight : 760
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(48, Math.max(20, Math.floor((width * height) / 26000)))
      nodes.length = 0
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: Math.random() * 1.6 + 1.1,
          accent: i % 5 === 0,
        })
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const primary = light ? '4, 120, 87' : '52, 245, 178'
      const secondary = light ? '3, 105, 161' : '56, 189, 248'
      const maxDist = 148

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        if (!reduced) {
          a.x += a.vx
          a.y += a.vy
          if (a.x < 0 || a.x > width) a.vx *= -1
          if (a.y < 0 || a.y > height) a.vy *= -1
        }

        const pdx = a.x - pointer.x
        const pdy = a.y - pointer.y
        const pDist = Math.hypot(pdx, pdy)
        if (pDist < 175) {
          const alpha = (1 - pDist / 175) * (light ? 0.25 : 0.42)
          ctx.strokeStyle = `rgba(${primary}, ${alpha.toFixed(3)})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dist = Math.hypot(a.x - b.x, a.y - b.y)
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (light ? 0.14 : 0.22)
            ctx.strokeStyle = `rgba(${a.accent || b.accent ? secondary : primary}, ${alpha.toFixed(3)})`
            ctx.lineWidth = 0.85
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        ctx.fillStyle = `rgba(${n.accent ? secondary : primary}, ${light ? 0.34 : 0.58})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }
    const onVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      } else if (!document.hidden && !reduced && !rafId) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    resize()
    draw()

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseleave', onLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [light])

  return <canvas ref={canvasRef} className="net-canvas" aria-hidden="true" />
}
