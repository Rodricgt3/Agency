import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, useReducedMotion } from 'motion/react'
import { agency, agencyPages, navigation, privateClients, questions, services } from './content'
import { CardBloom } from './CardBloom'
import { PlatformIcon, platforms } from './icons'
import { Closing, Journey, Ribbon, ServiceScene } from './Scenes'
import './site.css'

const logo = `${import.meta.env.BASE_URL}media/logo.png`

function Navigation() {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  return <header className="topbar">
    <a className="brand" href="#inicio" onClick={() => setOpen(false)}><img src={logo} alt={agency.name} /></a>
    <button className="menu-button" type="button" ref={button} aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>
      {open ? 'Cerrar' : 'Menú'}
    </button>
    <nav id="main-menu" className={open ? 'main-menu is-open' : 'main-menu'} aria-label="Principal">
      {navigation.map(({ id, label }) => <a href={`#${id}`} key={id} onClick={() => setOpen(false)}>{label}</a>)}
    </nav>
    <a className="button header-cta" href="#contact">Hablemos</a>
  </header>
}

function App() {
  const reduced = useReducedMotion()
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const id = window.location.hash.slice(1)
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return <>
    <a href="#card" className="skip">Ir al contenido</a>
    <Navigation />
    <main id="inicio">
      <span id="hero" className="anchor-alias" aria-hidden="true" />
      <section className="hero" aria-labelledby="headline">
        <CardBloom />
        <p className="hero-spec">{agency.description}</p>
        <motion.div className="hero-copy" initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .9, delay: .2, ease: [.22, 1, .36, 1] }}>
          <p className="mono trust">{agency.trust}</p>
          <h1 id="headline">{agency.headline.map((line) => <span key={line}>{line}</span>)}</h1>
        </motion.div>
      </section>
      <section id="card" className="intro section">
        <span id="studio" className="anchor-alias" aria-hidden="true" />
        <span className="mono eyebrow">01 — La agencia</span>
        <div className="intro-copy">
          <span className="mono">{agency.name}</span>
          <h2>{agency.introTitle}</h2>
          <p>{agency.intro}</p>
          <a className="text-link" href="#features">Ver servicios</a>
        </div>
      </section>
      <section id="features" className="services section" aria-labelledby="services-title">
        <span id="services" className="anchor-alias" aria-hidden="true" />
        <h2 id="services-title">Servicios</h2>
        <div className="service-grid">
          {services.map((service, index) => <article key={service.name}>
            <motion.div className={`service-art art-${index}`} initial={reduced ? false : { opacity: .5, rotate: [-12, 8, -8][index], scale: .86 }}
              whileInView={{ opacity: 1, rotate: 0, scale: 1 }} viewport={{ amount: .45 }} transition={{ duration: .65, ease: [.22, 1, .36, 1] }}>
              <span className="mono">{agency.name}</span>
              <strong>{service.name}</strong>
              <div className="tile-icon"><PlatformIcon index={service.icon} /></div>
            </motion.div>
            <h3>{service.name}</h3>
            <p>{service.platforms}</p>
            <ul>{service.perks.map((perk) => <li key={perk}>{perk}</li>)}</ul>
            <a className="text-link" href="#contact">{service.cta}</a>
          </article>)}
        </div>
      </section>
      <ServiceScene />
      <Journey />
      <section id="rewards" className="highlights section" aria-labelledby="highlight-title">
        <p className="mono private-label">{privateClients.name}</p>
        <h2 id="highlight-title">{privateClients.title}</h2>
        <p className="private-description">{privateClients.description}</p>
        <div className="highlight-grid">
          {privateClients.capabilities.map(({ title, description }) => <article key={title}>
            <h3>{title}</h3><p>{description}</p>
          </article>)}
        </div>
        <a className="button private-link" href={privateClients.href}>{privateClients.cta}</a>
        <div className="platforms"><span className="mono">Plataformas</span><div>{platforms.map((icon, index) => <div key={icon.name}><PlatformIcon index={index} /></div>)}</div></div>
      </section>
      <Ribbon />
      <section id="preguntas" className="questions section" aria-labelledby="questions-title">
        <h2 id="questions-title">Preguntas frecuentes</h2>
        {questions.map(({ question, answer }) => <details key={question}>
          <summary>{question}</summary><p>{answer}</p>
        </details>)}
      </section>
      <Closing />
    </main>
    <footer className="section">
      <div className="footer-brand"><a className="brand" href="#inicio"><img src={logo} alt={agency.name} /></a></div>
      <nav aria-label="Pie de página">{navigation.map(({ id, label }) => <a href={`#${id}`} key={id}>{label}</a>)}</nav>
      <nav aria-label="Páginas de la agencia">{agencyPages.map(({ href, label }) => <a href={href} key={href}>{label}</a>)}</nav>
      <small>© {new Date().getFullYear()} {agency.name}</small>
    </footer>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
