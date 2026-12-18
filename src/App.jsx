import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Aperture, ArrowDown, ArrowUp, ArrowUpRight, Asterisk, AtSign, Binary, BookOpen, Boxes, CalendarDays, Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Clock3, Compass, Cpu, CreditCard, Disc3, Download, Eye, Frame, Globe, Heart, Image as ImageIcon, Info, Landmark, Layers, Lightbulb, Link2, Mail, Map as MapIcon,
  MapPin, MessageCircle, Monitor, Music2, Network, Pencil, Phone, Play, QrCode, Rocket, RotateCcw, Save, Search, Send, Share2, Sparkles, SquarePlay, Star, Ticket,
  Timer, Users, X, Zap,
} from 'lucide-react';
import {
  CHAPTER_KEYS, COLUMNS, CURATORS, DEFAULT_COPY as COPY, DEFAULT_ICONS, IMAGES, LINKS, SLIDES, SOCIALS, SITE_LINKS, WORKS,
} from './data';
import './style.css';

const ICONS = {
  ticket: Ticket, calendar: CalendarDays, clock: Clock3, pin: MapPin, phone: Phone, arrowUpRight: ArrowUpRight, arrowDown: ArrowDown, arrowUp: ArrowUp,
  chevronLeft: ChevronLeft, chevronRight: ChevronRight, chevronUp: ChevronUp, chevronDown: ChevronDown, pencil: Pencil, save: Save, reset: RotateCcw,
  download: Download, close: X, qr: QrCode, chat: MessageCircle, book: BookOpen, at: AtSign, camera: Camera, play: SquarePlay, globe: Globe, cpu: Cpu,
  monitor: Monitor, layers: Layers, sparkles: Sparkles, image: ImageIcon, share: Share2, heart: Heart, star: Star, mail: Mail, link: Link2, search: Search,
  eye: Eye, info: Info, landmark: Landmark, card: CreditCard, users: Users, network: Network, binary: Binary, zap: Zap, disc: Disc3, aperture: Aperture,
  boxes: Boxes, frame: Frame, send: Send, music: Music2, lightbulb: Lightbulb, rocket: Rocket, asterisk: Asterisk, map: MapIcon, compass: Compass, timer: Timer,
};

function ItemIcon({ name, size = 16 }) {
  const Cmp = ICONS[name] || Sparkles;
  return <Cmp size={size} strokeWidth={1.8} className="ico" aria-hidden="true" />;
}

function SlotIcon({ slot, size = 16 }) {
  return <ItemIcon name={DEFAULT_ICONS[slot] || 'sparkles'} size={size} />;
}

function Ext({ href, className = '', children }) {
  return <a className={`ext ${className}`} href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function Cta({ href, slot, label, ghost = false }) {
  return (
    <a className={`cta${ghost ? ' cta-ghost' : ''}`} href={href} target="_blank" rel="noreferrer">
      <SlotIcon slot={slot} size={15} />
      <span>{label}</span>
      <ArrowUpRight size={13} className="cta-arrow" aria-hidden="true" />
    </a>
  );
}

const BINARY_COLS = Array.from({ length: 18 }, (_, i) => {
  let seed = (i + 1) * 9973 + 12345;
  let text = '';
  for (let k = 0; k < 44; k += 1) {
    seed = (seed * 9301 + 49297) % 233280;
    text += `${seed / 233280 > 0.5 ? '1' : '0'}\n`;
  }
  return { text, dur: 24 + ((i * 7) % 20), delay: -((i * 9) % 28) };
});

function circularDelta(i, index, n) {
  let d = i - index;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
}

function cardStyle(d) {
  const ad = Math.min(Math.abs(d), 4);
  const y = d === 0 ? 0 : Math.sign(d) * 64;
  const z = -ad * 150;
  const rx = -d * 36;
  const sc = ad === 0 ? 1 : Math.max(0.74, 1 - ad * 0.12);
  return {
    transform: `translate(-50%, -50%) translate3d(0, ${y}%, ${z}px) rotateX(${rx}deg) scale(${sc})`,
    opacity: ad === 0 ? 1 : ad === 1 ? 0.66 : 0,
    zIndex: 30 - ad,
    pointerEvents: ad <= 1 ? 'auto' : 'none',
  };
}

export default function App() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [workFocus, setWorkFocus] = useState(null);
  const [qrOpen, setQrOpen] = useState(null);
  const [hintVisible, setHintVisible] = useState(true);
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const lockRef = useRef(false);
  const total = SLIDES.length;
  const indexRef = useRef(index);
  indexRef.current = index;

  const step = useCallback((delta) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setTimeout(() => { lockRef.current = false; }, 720);
    const prev = indexRef.current;
    const next = ((prev + delta) % total + total) % total;
    if (next === prev) return;
    indexRef.current = next;
    setDir(delta > 0 ? 1 : -1);
    setIndex(next);
    setHintVisible(false);
    setQrOpen(null);
  }, [total]);

  const goTo = useCallback((target) => {
    const prev = indexRef.current;
    const next = ((target % total) + total) % total;
    if (next === prev) return;
    let diff = next - prev;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    indexRef.current = next;
    setDir(diff > 0 ? 1 : -1);
    setIndex(next);
    setHintVisible(false);
    setQrOpen(null);
  }, [total]);

  useEffect(() => {
    document.title = `${COPY.title} — 西岸美术馆`;
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setHintVisible(false), 6500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          el.style.setProperty('--px', tx.toFixed(3));
          el.style.setProperty('--py', ty.toFixed(3));
        });
      }
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    let acc = 0;
    let lastT = 0;
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      const sc = e.target.closest && e.target.closest('.m-scroll');
      if (sc && sc.scrollHeight > sc.clientHeight + 4) {
        const atTop = sc.scrollTop <= 0 && e.deltaY < 0;
        const atBottom = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1 && e.deltaY > 0;
        if (!atTop && !atBottom) return;
      }
      e.preventDefault();
      const now = Date.now();
      if (now - lastT > 280) acc = 0;
      lastT = now;
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const dy = e.deltaMode === 1 ? raw * 16 : raw;
      acc += dy;
      if (Math.abs(acc) > 36) {
        step(acc > 0 ? 1 : -1);
        acc = 0;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [step]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target && e.target.closest ? e.target : null;
      if (e.key === 'Escape') { setQrOpen(null); return; }
      if (e.key === ' ' && tag && tag.closest('a, button, [role="button"]')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      else if (e.key === 'End') { e.preventDefault(); goTo(SLIDES.length - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, goTo]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    let sx = 0;
    let sy = 0;
    let tracking = false;
    const ts = (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      tracking = true;
    };
    const te = (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx) * 1.2) step(dy < 0 ? 1 : -1);
      else if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    };
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchend', te, { passive: true });
    return () => { el.removeEventListener('touchstart', ts); el.removeEventListener('touchend', te); };
  }, [step]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    let sx = 0;
    let sy = 0;
    let active = false;
    const down = (e) => {
      if (e.button !== 0) return;
      if (e.target.closest && e.target.closest('a, button, [role="button"], .m-right, .card')) return;
      sx = e.clientX;
      sy = e.clientY;
      active = true;
    };
    const up = (e) => {
      if (!active) return;
      active = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.abs(dy) > 64 && Math.abs(dy) > Math.abs(dx) * 1.1) step(dy < 0 ? 1 : -1);
      else if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    };
    const cancel = () => { active = false; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); };
  }, [step]);

  const slide = SLIDES[index];
  const dirClass = dir > 0 ? 'from-down' : 'from-up';

  const renderLeft = () => {
    switch (slide.id) {
      case 'intro':
        return (
          <>
            <p className="m-kicker">EXHIBITION · 2026—27</p>
            <p className="m-title">{COPY.title}</p>
            <p className="m-sub">{COPY.subtitle}</p>
            <p className="m-meta">{COPY.room} · {COPY.dates}</p>
            <Cta href={LINKS.ticket} slot="intro.ticket" label={COPY.ticket} />
          </>
        );
      case 'curators':
        return (
          <>
            <p className="m-kicker">{COPY.curatorsKicker}</p>
            <p className="m-title">{COPY.curatorsTitle}</p>
            <p className="m-sub">{COPY.curatorsNote}</p>
          </>
        );
      case 'organizers':
        return (
          <>
            <p className="m-kicker">{COPY.orgKicker}</p>
            <p className="m-title">{COPY.orgTitle}</p>
            <p className="m-sub">{COPY.orgNote}</p>
          </>
        );
      case 'artist':
        return (
          <>
            <p className="m-kicker">{COPY.artistKicker}</p>
            <p className="m-title">{COPY.artistTitle}</p>
            <p className="m-sub">{COPY.artistBio}</p>
          </>
        );
      case 'works':
        return (
          <>
            <p className="m-kicker">{COPY.worksKicker}</p>
            <p className="m-title">{COPY.worksTitle}</p>
            <p className="m-sub">{COPY.worksNote}</p>
          </>
        );
      case 'visit':
        return (
          <>
            <p className="m-kicker">{COPY.visitKicker}</p>
            <p className="m-title">{COPY.visitTitle}</p>
            <p className="m-sub m-strong">{COPY.dates}</p>
            <Cta href={LINKS.ticket} slot="visit.ticket" label={COPY.ticket} />
            <p className="m-tiny">{COPY.mapNote}</p>
          </>
        );
      case 'ticket':
        return (
          <>
            <p className="m-kicker">{COPY.ticketKicker}</p>
            <p className="m-title">{COPY.ticketTitle}</p>
            <p className="m-sub">{COPY.ticketNote}</p>
            <Cta href={LINKS.ticket} slot="ticket.buy" label={COPY.ticketCta} />
            <Cta href={LINKS.membership} slot="ticket.card" label={COPY.ticketCard} ghost />
          </>
        );
      case 'follow':
        return (
          <>
            <p className="m-kicker">{COPY.followKicker}</p>
            <p className="m-title">{COPY.followTitle}</p>
            <p className="m-sub">{COPY.followNote}</p>
          </>
        );
      case 'contact':
        return (
          <>
            <p className="m-kicker">{COPY.contactKicker}</p>
            <p className="m-title">{COPY.contactTitle}</p>
            <p className="m-sub m-en">{COPY.contactEn}</p>
            <ul className="m-visit m-visit-sm">
              <li><SlotIcon slot="contact.address" size={14} /><div><p>{COPY.address}</p></div></li>
              <li><SlotIcon slot="contact.phone" size={14} /><div><p><Ext href="tel:02131011015">{COPY.phone}</Ext></p></div></li>
              <li><SlotIcon slot="contact.hours" size={14} /><div><p>{COPY.hours}</p></div></li>
            </ul>
            <Cta href={LINKS.source} slot="ticket.source" label={COPY.sourceLink2} ghost />
          </>
        );
      default:
        return null;
    }
  };

  const renderRight = () => {
    switch (slide.id) {
      case 'intro':
        return (
          <>
            <p className="m-kicker">CONTEXT — 01 / 前言</p>
            <p className="m-p">{COPY.intro1}</p>
            <p className="m-p">{COPY.intro2}</p>
          </>
        );
      case 'curators':
        return (
          <ul className="m-list">
            {CURATORS.map((c, i) => (
              <li key={c.key}>
                <span className="m-num">0{i + 1}</span>
                {c.href ? (
                  <Ext href={c.href}>{COPY[c.key]}<ArrowUpRight size={11} className="ico" /></Ext>
                ) : (
                  <span>{COPY[c.key]}</span>
                )}
              </li>
            ))}
          </ul>
        );
      case 'organizers':
        return (
          <ul className="m-list m-roles">
            <li><span className="m-dot" /><span className="m-role">{COPY.org1Role}</span><Ext href={LINKS.organizerPompidou}>{COPY.org1}<ArrowUpRight size={11} className="ico" /></Ext></li>
            <li><span className="m-dot" /><span className="m-role">{COPY.org2Role}</span><Ext href={LINKS.organizerWestbund}>{COPY.org2}<ArrowUpRight size={11} className="ico" /></Ext></li>
            <li><span className="m-dot" /><span className="m-role">{COPY.org3Role}</span><Ext href={LINKS.project}>{COPY.org3}<ArrowUpRight size={11} className="ico" /></Ext></li>
          </ul>
        );
      case 'artist':
        return (
          <ul className="m-list">
            <li><span className="m-dot" />{COPY.artistName}<span className="m-muted"> · {COPY.artistEn}</span></li>
            <li><span className="m-dot" />{COPY.artistFact1}</li>
            <li><span className="m-dot" />{COPY.artistFact2}</li>
            <li className="m-linkrow"><Ext href={LINKS.artist}>{COPY.artistLink}<ArrowUpRight size={11} className="ico" /></Ext></li>
          </ul>
        );
      case 'works':
        return (
          <>
            <ul className="m-list m-works">
              {WORKS.map((w, i) => (
                <li key={w.key}>
                  <button
                    type="button"
                    className={`work-row${workFocus === i ? ' is-on' : ''}`}
                    title="点击切换右侧图版"
                    onClick={() => setWorkFocus(workFocus === i ? null : i)}
                  >
                    <span className="work-thumb"><img src={w.img} alt="" draggable={false} /></span>
                    <span className="work-txt"><b>{COPY[w.key]}</b><small>{COPY[w.metaKey]}</small></span>
                    <span className="work-idx">0{i + 1}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="m-tiny">{COPY.worksCredit}</p>
          </>
        );
      case 'visit':
        return (
          <>
            <ul className="m-visit">
              <li><SlotIcon slot="visit.dates" size={14} /><div><span className="v-label">{COPY.datesLabel}</span><p>{COPY.dates}</p></div></li>
              <li><SlotIcon slot="visit.hours" size={14} /><div><span className="v-label">{COPY.hoursLabel}</span><p>{COPY.hours} · {COPY.closed}</p></div></li>
              <li><SlotIcon slot="visit.address" size={14} /><div><span className="v-label">{COPY.addressLabel}</span><p>{COPY.address}</p></div></li>
              <li><SlotIcon slot="visit.phone" size={14} /><div><span className="v-label">{COPY.phoneLabel}</span><p><Ext href="tel:02131011015">{COPY.phone}</Ext></p></div></li>
            </ul>
            <div className="chapters">
              <p className="m-kicker">{COPY.chaptersTitle}</p>
              <ol>
                {CHAPTER_KEYS.map((k, i) => (
                  <li key={k}><i>0{i + 1}</i>{COPY[k]}</li>
                ))}
              </ol>
            </div>
          </>
        );
      case 'ticket':
        return (
          <ul className="m-links">
            <li>
              <Ext href={LINKS.ticket} className="link-row">
                <SlotIcon slot="ticket.buy" size={15} />
                <span className="link-txt"><b>{COPY.ticketBuy}</b><small>{COPY.ticketBuyNote}</small></span>
                <ArrowUpRight size={12} className="ico" />
              </Ext>
            </li>
            <li>
              <Ext href={LINKS.membership} className="link-row">
                <SlotIcon slot="ticket.card" size={15} />
                <span className="link-txt"><b>{COPY.ticketCard}</b><small>{COPY.ticketCardNote}</small></span>
                <ArrowUpRight size={12} className="ico" />
              </Ext>
            </li>
            <li>
              <Ext href={LINKS.source} className="link-row">
                <SlotIcon slot="ticket.source" size={15} />
                <span className="link-txt"><b>{COPY.ticketSource}</b><small>{COPY.ticketSourceNote}</small></span>
                <ArrowUpRight size={12} className="ico" />
              </Ext>
            </li>
          </ul>
        );
      case 'follow':
        return (
          <ul className="m-social">
            {SOCIALS.map((soc) => (
              <li key={soc.id}>
                {soc.qr ? (
                  <button
                    type="button"
                    className={`soc-row${qrOpen === soc.qr ? ' is-on' : ''}`}
                    onClick={() => setQrOpen(qrOpen === soc.qr ? null : soc.qr)}
                  >
                    <SlotIcon slot={soc.slot} size={15} />
                    <span className="soc-name">{COPY[soc.labelKey]}</span>
                    <QrCode size={11} className="ico ico-end" />
                  </button>
                ) : (
                  <Ext href={soc.href} className="soc-row">
                    <SlotIcon slot={soc.slot} size={15} />
                    <span className="soc-name">{COPY[soc.labelKey]}</span>
                    <ArrowUpRight size={12} className="ico ico-end" />
                  </Ext>
                )}
              </li>
            ))}
          </ul>
        );
      case 'contact':
        return (
          <>
            <p className="m-kicker">{COPY.navTitle}</p>
            <div className="nav-grid">
              {SITE_LINKS.map(([key, href]) => (
                <Ext key={key} href={href} className="nav-link">{COPY[key]}<ArrowUpRight size={10} className="ico" /></Ext>
              ))}
            </div>
            <div className="imprint">
              <p>{COPY.copyright}</p>
              <p><Ext href={LINKS.icp}>{COPY.icp}</Ext></p>
              <p><Ext href={LINKS.como}>{COPY.credit}</Ext></p>
              <p>{COPY.rebuilt}</p>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="site" ref={rootRef}>
      <div className="fx" aria-hidden="true">
        <div className="fx-binary">
          {BINARY_COLS.map((c, i) => (
            <div className="fx-col" key={i} style={{ '--dur': `${c.dur}s`, '--delay': `${c.delay}s` }}>
              <pre>{c.text}{c.text}</pre>
            </div>
          ))}
        </div>
        <div className="fx-scan" />
        <div className="fx-grain" />
      </div>

      <header className="topbar">
        <a className="brand" href={LINKS.home} target="_blank" rel="noreferrer">
          <span className="brand-mark">W</span>
          <span className="brand-txt">{COPY.brand}</span>
        </a>
        <div className="top-mid">{COPY.topPath}</div>
        <div className="top-right">
          <Ext href={LINKS.source} className="top-link">{COPY.sourceLink}<ArrowUpRight size={11} className="ico" /></Ext>
        </div>
      </header>

      <main className="stage" ref={stageRef}>
        <div className="stage-meta" aria-hidden="true">
          <span>EXHIBITION · 2026—27</span>
          <span>{slide.fig} / {String(total).padStart(2, '0')} · {slide.latin}</span>
          <span>西岸美术馆 · 展厅 3</span>
        </div>
        <div className="hairline" aria-hidden="true" />

        <div className={`glyph-layer ${dirClass}`} key={slide.id} aria-hidden="true">
          <div className={`glyph len-${slide.glyph.length}`}>
            {slide.glyph.split('').map((ch, i) => (
              <span key={i} className={`glyph-ch${i % 2 ? ' is-outline' : ' is-solid'}`} style={{ '--i': i }}>{ch}</span>
            ))}
          </div>
        </div>

        <div className="deck-wrap">
          <div className="deck">
            {SLIDES.map((s, i) => {
              const d = circularDelta(i, index, total);
              const ad = Math.abs(d);
              const isActive = d === 0;
              const isWorks = s.id === 'works';
              const focused = isWorks && workFocus != null;
              const imgSrc = focused ? WORKS[workFocus].img : s.img;
              const cap = focused ? `FIG. 05.${workFocus + 1} / ${COPY[WORKS[workFocus].key]}` : s.caption;
              const alt = focused ? `${COPY[WORKS[workFocus].key]} — ${COPY[WORKS[workFocus].metaKey]}` : cap;
              return (
                <figure
                  key={s.id}
                  className={`card${isActive ? ' is-active' : ''}${s.paper ? ' is-paper' : ''}${isWorks ? ' is-works' : ''}`}
                  style={cardStyle(d)}
                  aria-hidden={ad > 1 ? 'true' : undefined}
                  onClick={() => {
                    if (ad === 1) step(d);
                    else if (isActive && focused) setWorkFocus(null);
                  }}
                >
                  <div className="print">
                    <div className="print-media">
                      <img key={focused ? `work-${workFocus}` : s.id} src={imgSrc} alt={alt} draggable={false} />
                    </div>
                    <figcaption className="print-cap">
                      <span>{cap}</span>
                      <span>{s.fig}/{String(total).padStart(2, '0')}</span>
                    </figcaption>
                  </div>
                </figure>
              );
            })}
          </div>
        </div>

        <div className={`meta-dock m-scroll ${dirClass}`}>
          <aside className={`meta m-left meta-in ${dirClass}`} key={`l-${slide.id}`}>{renderLeft()}</aside>
          <aside className={`meta m-right meta-in ${dirClass}`} key={`r-${slide.id}`}>{renderRight()}</aside>
        </div>

        {slide.id === 'follow' && qrOpen && (
          <div className="qr-pop" role="dialog" aria-label="二维码">
            <img src={qrOpen === 'wechat' ? IMAGES.qrWechat : IMAGES.qrMini} alt={qrOpen === 'wechat' ? COPY.followWechat : COPY.followMini} />
            <p>{qrOpen === 'wechat' ? COPY.qrWechatNote : COPY.qrMiniNote}</p>
            <button type="button" aria-label="关闭二维码" onClick={() => setQrOpen(null)}><X size={12} /></button>
          </div>
        )}

        <div className="pager">
          <button type="button" onClick={() => step(-1)} aria-label="上一章节"><ChevronUp size={16} /></button>
          <div className="pager-count"><b>{slide.fig}</b><span>/{String(total).padStart(2, '0')}</span></div>
          <div className="pager-bar" aria-hidden="true"><i style={{ height: `${((index + 1) / total) * 100}%` }} /></div>
          <button type="button" onClick={() => step(1)} aria-label="下一章节"><ChevronDown size={16} /></button>
        </div>

        {hintVisible && <div className="hint"><span className="hint-dot" /><span>{COPY.hint}</span></div>}
      </main>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1, 2, 3].map((k) => (
            <span className="ticker-item" key={k}>{COPY.marquee}</span>
          ))}
        </div>
      </div>

      <footer className="sheet" aria-label="章节索引">
        {COLUMNS.map((col) => (
          <section className={`col col-${col.id}`} key={col.id}>
            <header className="col-head">
              <b>{COPY[col.enKey]}</b>
              <span>{COPY[col.labelKey]}</span>
            </header>
            <div className="col-chips">
              {col.slideIds.map((sid) => {
                const i = SLIDES.findIndex((s) => s.id === sid);
                const s = SLIDES[i];
                const active = index === i;
                return (
                  <button
                    key={sid}
                    type="button"
                    aria-pressed={active}
                    className={`chip${active ? ' is-active' : ''}${sid === 'contact' ? ' chip-pin' : ''}`}
                    onClick={() => goTo(i)}
                  >
                    {COPY[s.chipKey]}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </footer>
    </div>
  );
}
