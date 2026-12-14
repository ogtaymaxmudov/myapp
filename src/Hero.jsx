import { slides } from './slides.js'

export default function Hero({ slide, setSlide, setPaused }) {
  const current = slides[slide]
  return <section className="full-hero" id="home" role="region" aria-roledescription="karusel" aria-label="Kurs istiqamətləri" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false) }}>
    <div className="full-hero-image" style={{ backgroundPosition: `${(slide === 5 ? 2 : slide) * 25}% center` }} />
    <div className="full-hero-shade" />
    <div className="wrap full-hero-content">
      <div className="full-hero-text" aria-live="off">
        <div className="full-hero-kicker"><span>✦</span> {current.category} / ONLINE TƏDRİS</div>
        <h1>{current.title}<br/><em>{current.accent}</em></h1>
        <p>{current.text}</p>
        <a className="btn-main" href="#courses">Kursları kəşf et <span>↗</span></a>
      </div>
      <div className="full-hero-bottom">
        <div className="full-hero-controls"><button aria-label="Əvvəlki slayd" onClick={() => setSlide((slide + slides.length - 1) % slides.length)}>←</button><span>{String(slide + 1).padStart(2, '0')} <i>/</i> {String(slides.length).padStart(2, '0')}</span><button aria-label="Növbəti slayd" onClick={() => setSlide((slide + 1) % slides.length)}>→</button></div>
        <div className="full-hero-tabs">{slides.map((item, i) => <button key={item.category} className={slide === i ? 'active' : ''} aria-label={`${item.category} slaydı`} aria-current={slide === i ? 'true' : undefined} onClick={() => setSlide(i)}><span>0{i + 1}</span>{item.category}</button>)}</div>
      </div>
    </div>
  </section>
}
