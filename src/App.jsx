import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Aperture, ArrowDown, ArrowUp, ArrowUpRight, Asterisk, AtSign, Binary, BookOpen, Boxes, CalendarDays, Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Clock3, Compass, Cpu, CreditCard, Disc3, Download, Eye, Frame, Globe, Heart, Image as ImageIcon, Info, Landmark, Layers, Lightbulb, Link2, Mail, Map as MapIcon,
  MapPin, MessageCircle, Monitor, Music2, Network, Pencil, Phone, Play, QrCode, Rocket, RotateCcw, Save, Search, Send, Share2, Sparkles, SquarePlay, Star, Ticket,
  Timer, Users, X, Zap,
} from 'lucide-react';
import {
  CHAPTER_KEYS, COLUMNS, CURATORS, DEFAULT_COPY, DEFAULT_ICONS, IMAGES, LINKS, SLIDES, SOCIALS, SITE_LINKS, WORKS,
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
const ICON_NAMES = Object.keys(ICONS);

const SEED = typeof window !== 'undefined' && window.__CW_CONTENT__ ? window.__CW_CONTENT__ : null;
const storageKey = () => `cw-edit-v2:${SEED?.id || 'base'}`;
const baseline = () => ({
  copy: { ...DEFAULT_COPY, ...(SEED?.copy || {}) },
  icons: { ...DEFAULT_ICONS, ...(SEED?.icons || {}) },
});
function loadInitial() {
  const base = baseline();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey()) || 'null');
    if (saved) return { copy: { ...base.copy, ...(saved.copy || {}) }, icons: { ...base.icons, ...(saved.icons || {}) } };
  } catch { /* storage unavailable */ }
  return base;
}

const Ctx = createContext({ editing: false, copy: DEFAULT_COPY, setField: () => {}, icons: DEFAULT_ICONS, openPicker: () => {} });

function Editable({ id, value, onChange, editing, as: Tag = 'span', className = '', multiline = false, ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && el.innerText !== value && document.activeElement !== el) el.innerText = value;
  }, [value, editing]);
  const editable = editing ? {
    contentEditable: 'plaintext-only',
    suppressContentEditableWarning: true,
    spellCheck: false,
    'data-editable': id,
    onInput: (e) => onChange(e.currentTarget.innerText),
    onBlur: (e) => onChange(e.currentTarget.innerText.replace(/\n+$/, '')),
    onPaste: (e) => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, multiline ? text : text.replace(/\s*\n+\s*/g, ' '));
    },
    onKeyDown: (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !multiline) { e.preventDefault(); e.currentTarget.blur(); }
      if (e.key === 'Escape') e.currentTarget.blur();
    },
    onPointerDown: (e) => e.stopPropagation(),
  } : {};
  return <Tag ref={ref} className={`${className}${editing ? ' is-editable' : ''}`} {...rest} {...editable} />;
}

function T({ id, as = 'span', className = '', multiline = false }) {
  const { editing, copy, setField } = useContext(Ctx);
  return <Editable id={id} as={as} className={className} multiline={multiline} value={copy[id] ?? ''} onChange={(v) => setField(id, v)} editing={editing} />;
}

function ItemIcon({ name, size = 16, className = '' }) {
  const Cmp = ICONS[name] || Sparkles;
  return <Cmp size={size} strokeWidth={1.8} className={`ico ${className}`} aria-hidden="true" />;
}

function SlotIcon({ slot, size = 16 }) {
  const { editing, icons, openPicker } = useContext(Ctx);
  const name = icons[slot] || DEFAULT_ICONS[slot] || 'sparkles';
  if (!editing) return <ItemIcon name={name} size={size} />;
  const activate = (e) => { e.preventDefault(); e.stopPropagation(); openPicker(slot); };
  return (
    <span
      role="button"
      tabIndex={0}
      className="icon-slot"
      title={`点击更换图标 · ${name}`}
      onClick={activate}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') activate(e); e.stopPropagation(); }}
    >
      <ItemIcon name={name} size={size} />
      <span className="icon-slot-badge"><Pencil size={8} /></span>
    </span>
  );
}

function Ext({ href, className = '', children, ...rest }) {
  const { editing } = useContext(Ctx);
  return (
    <a className={`ext ${className}`} href={href} target="_blank" rel="noreferrer" {...rest} onClick={(e) => { if (editing) e.preventDefault(); }}>
      {children}
    </a>
  );
}

function Cta({ href, slot, labelId, ghost = false }) {
  const { editing } = useContext(Ctx);
  return (
    <a className={`cta${ghost ? ' cta-ghost' : ''}`} href={href} target="_blank" rel="noreferrer" onClick={(e) => { if (editing) e.preventDefault(); }}>
      <SlotIcon slot={slot} size={15} />
      <T id={labelId} className="cta-text" />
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
  const [initial] = useState(loadInitial);
  const [copy, setCopy] = useState(initial.copy);
  const [icons, setIcons] = useState(initial.icons);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [editing, setEditing] = useState(false);
  const [picker, setPicker] = useState(null);
  const [workFocus, setWorkFocus] = useState(null);
  const [qrOpen, setQrOpen] = useState(null);
  const [hintVisible, setHintVisible] = useState(true);
  const [toast, setToast] = useState('');
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const lockRef = useRef(false);
  const toastTimer = useRef(0);
  const total = SLIDES.length;
  const indexRef = useRef(index);
  indexRef.current = index;
  const editingRef = useRef(editing);
  editingRef.current = editing;

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }, []);

  const setField = useCallback((key, value) => {
    setCopy((c) => (c[key] === value ? c : { ...c, [key]: value }));
  }, []);

  const openPicker = useCallback((slot) => setPicker((prev) => (prev === slot ? null : slot)), []);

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
    setPicker(null);
  }, [total]);

  useEffect(() => {
    document.title = `${copy.title} — 西岸美术馆`;
  }, [copy.title]);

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
      if (editingRef.current || e.ctrlKey) return;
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
      if (editingRef.current) return;
      const tag = e.target && e.target.closest ? e.target : null;
      if (e.key === 'Escape') { setPicker(null); setQrOpen(null); return; }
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
      if (editingRef.current || e.touches.length !== 1) return;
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
      if (editingRef.current || e.button !== 0) return;
      if (e.target.closest && e.target.closest('a, button, [role="button"], [data-editable], .m-right, .card')) return;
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

  const pickIcon = (name) => {
    if (!picker) return;
    setIcons((ic) => ({ ...ic, [picker]: name }));
    setPicker(null);
  };

  const startEdit = () => {
    setEditing(true);
    setPicker(null);
    setQrOpen(null);
    setHintVisible(false);
  };

  const saveEdit = () => {
    try {
      localStorage.setItem(storageKey(), JSON.stringify({ copy, icons }));
      showToast('已保存到当前浏览器 · 「导出网页」可下载 HTML');
    } catch {
      showToast('保存失败：浏览器本地存储不可用');
    }
    setEditing(false);
    setPicker(null);
  };

  const resetEdit = () => {
    const b = baseline();
    setCopy({ ...b.copy });
    setIcons({ ...b.icons });
    setWorkFocus(null);
    try { localStorage.removeItem(storageKey()); } catch { /* ignore */ }
    showToast('已恢复初始内容');
  };

  const exportHtml = () => {
    const clone = document.documentElement.cloneNode(true);
    const root = clone.querySelector('#root');
    if (root) root.innerHTML = '';
    clone.querySelectorAll('script[data-cw-seed], script[data-cw-boot]').forEach((n) => n.remove());
    const payload = JSON.stringify({ id: Date.now(), copy, icons }).replace(/</g, '\\u003c');
    const seed = document.createElement('script');
    seed.setAttribute('data-cw-seed', '');
    seed.textContent = `window.__CW_CONTENT__=${payload};`;
    const head = clone.querySelector('head');
    const firstScript = head.querySelector('script');
    if (firstScript) firstScript.before(seed);
    else head.appendChild(seed);
    const html = `<!DOCTYPE html>\n${clone.outerHTML}`;
    const blob = new Blob([`\uFEFF${html}`], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(copy.title || '展览').replace(/[\\/:*?"<>|]/g, '')}-已编辑.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast('已导出含当前文字与图标的 HTML 文件');
  };

  const ctxValue = useMemo(() => ({ editing, copy, setField, icons, openPicker }), [editing, copy, setField, icons, openPicker]);

  const slide = SLIDES[index];
  const dirClass = dir > 0 ? 'from-down' : 'from-up';

  const renderLeft = () => {
    switch (slide.id) {
      case 'intro':
        return (
          <>
            <p className="m-kicker">EXHIBITION · 2026—27</p>
            <T id="title" as="p" className="m-title" />
            <T id="subtitle" as="p" className="m-sub" multiline />
            <p className="m-meta"><T id="room" /> · <T id="dates" /></p>
            <Cta href={LINKS.ticket} slot="intro.ticket" labelId="ticket" />
          </>
        );
      case 'curators':
        return (
          <>
            <T id="curatorsKicker" as="p" className="m-kicker" />
            <T id="curatorsTitle" as="p" className="m-title" />
            <T id="curatorsNote" as="p" className="m-sub" multiline />
          </>
        );
      case 'organizers':
        return (
          <>
            <T id="orgKicker" as="p" className="m-kicker" />
            <T id="orgTitle" as="p" className="m-title" />
            <T id="orgNote" as="p" className="m-sub" multiline />
          </>
        );
      case 'artist':
        return (
          <>
            <T id="artistKicker" as="p" className="m-kicker" />
            <T id="artistTitle" as="p" className="m-title" />
            <T id="artistBio" as="p" className="m-sub" multiline />
          </>
        );
      case 'works':
        return (
          <>
            <T id="worksKicker" as="p" className="m-kicker" />
            <T id="worksTitle" as="p" className="m-title" />
            <T id="worksNote" as="p" className="m-sub" multiline />
          </>
        );
      case 'visit':
        return (
          <>
            <T id="visitKicker" as="p" className="m-kicker" />
            <T id="visitTitle" as="p" className="m-title" />
            <p className="m-sub m-strong"><T id="dates" /></p>
            <Cta href={LINKS.ticket} slot="visit.ticket" labelId="ticket" />
            <p className="m-tiny"><T id="mapNote" /></p>
          </>
        );
      case 'ticket':
        return (
          <>
            <T id="ticketKicker" as="p" className="m-kicker" />
            <T id="ticketTitle" as="p" className="m-title" />
            <T id="ticketNote" as="p" className="m-sub" multiline />
            <Cta href={LINKS.ticket} slot="ticket.buy" labelId="ticketCta" />
            <Cta href={LINKS.membership} slot="ticket.card" labelId="ticketCard" ghost />
          </>
        );
      case 'follow':
        return (
          <>
            <T id="followKicker" as="p" className="m-kicker" />
            <T id="followTitle" as="p" className="m-title" />
            <T id="followNote" as="p" className="m-sub" multiline />
          </>
        );
      case 'contact':
        return (
          <>
            <T id="contactKicker" as="p" className="m-kicker" />
            <T id="contactTitle" as="p" className="m-title" />
            <T id="contactEn" as="p" className="m-sub m-en" />
            <ul className="m-visit m-visit-sm">
              <li><SlotIcon slot="contact.address" size={14} /><div><p><T id="address" /></p></div></li>
              <li><SlotIcon slot="contact.phone" size={14} /><div><p><Ext href="tel:02131011015"><T id="phone" /></Ext></p></div></li>
              <li><SlotIcon slot="contact.hours" size={14} /><div><p><T id="hours" /></p></div></li>
            </ul>
            <Cta href={LINKS.source} slot="ticket.source" labelId="sourceLink2" ghost />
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
            <T id="intro1" as="p" className="m-p" multiline />
            <T id="intro2" as="p" className="m-p" multiline />
          </>
        );
      case 'curators':
        return (
          <ul className="m-list">
            {CURATORS.map((c, i) => (
              <li key={c.key}>
                <span className="m-num">0{i + 1}</span>
                {c.href ? (
                  <Ext href={c.href}><T id={c.key} /><ArrowUpRight size={11} className="ico" /></Ext>
                ) : (
                  <span><T id={c.key} /></span>
                )}
              </li>
            ))}
          </ul>
        );
      case 'organizers':
        return (
          <ul className="m-list m-roles">
            <li><span className="m-dot" /><span className="m-role"><T id="org1Role" /></span><Ext href={LINKS.organizerPompidou}><T id="org1" /><ArrowUpRight size={11} className="ico" /></Ext></li>
            <li><span className="m-dot" /><span className="m-role"><T id="org2Role" /></span><Ext href={LINKS.organizerWestbund}><T id="org2" /><ArrowUpRight size={11} className="ico" /></Ext></li>
            <li><span className="m-dot" /><span className="m-role"><T id="org3Role" /></span><Ext href={LINKS.project}><T id="org3" /><ArrowUpRight size={11} className="ico" /></Ext></li>
          </ul>
        );
      case 'artist':
        return (
          <ul className="m-list">
            <li><span className="m-dot" /><T id="artistName" /><span className="m-muted"> · <T id="artistEn" /></span></li>
            <li><span className="m-dot" /><T id="artistFact1" /></li>
            <li><span className="m-dot" /><T id="artistFact2" /></li>
            <li className="m-linkrow"><Ext href={LINKS.artist}><T id="artistLink" /><ArrowUpRight size={11} className="ico" /></Ext></li>
          </ul>
        );
      case 'works':
        return (
          <>
            <ul className="m-list m-works">
              {WORKS.map((w, i) => (
                <li key={w.key}>
                  <div
                    role="button"
                    tabIndex={0}
                    className={`work-row${workFocus === i ? ' is-on' : ''}`}
                    title="点击切换右侧图版"
                    onClick={() => { if (!editing) setWorkFocus(workFocus === i ? null : i); }}
                    onKeyDown={(e) => { if (!editing && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setWorkFocus(workFocus === i ? null : i); } }}
                  >
                    <span className="work-thumb"><img src={w.img} alt="" draggable={false} /></span>
                    <span className="work-txt"><b><T id={w.key} /></b><small><T id={w.metaKey} /></small></span>
                    <span className="work-idx">0{i + 1}</span>
                  </div>
                </li>
              ))}
            </ul>
            <p className="m-tiny"><T id="worksCredit" /></p>
          </>
        );
      case 'visit':
        return (
          <>
            <ul className="m-visit">
              <li><SlotIcon slot="visit.dates" size={14} /><div><span className="v-label"><T id="datesLabel" /></span><p><T id="dates" /></p></div></li>
              <li><SlotIcon slot="visit.hours" size={14} /><div><span className="v-label"><T id="hoursLabel" /></span><p><T id="hours" /> · <T id="closed" /></p></div></li>
              <li><SlotIcon slot="visit.address" size={14} /><div><span className="v-label"><T id="addressLabel" /></span><p><T id="address" /></p></div></li>
              <li><SlotIcon slot="visit.phone" size={14} /><div><span className="v-label"><T id="phoneLabel" /></span><p><Ext href="tel:02131011015"><T id="phone" /></Ext></p></div></li>
            </ul>
            <div className="chapters">
              <p className="m-kicker"><T id="chaptersTitle" /></p>
              <ol>
                {CHAPTER_KEYS.map((k, i) => (
                  <li key={k}><i>0{i + 1}</i><T id={k} /></li>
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
                <span className="link-txt"><b><T id="ticketBuy" /></b><small><T id="ticketBuyNote" /></small></span>
                <ArrowUpRight size={12} className="ico" />
              </Ext>
            </li>
            <li>
              <Ext href={LINKS.membership} className="link-row">
                <SlotIcon slot="ticket.card" size={15} />
                <span className="link-txt"><b><T id="ticketCard" /></b><small><T id="ticketCardNote" /></small></span>
                <ArrowUpRight size={12} className="ico" />
              </Ext>
            </li>
            <li>
              <Ext href={LINKS.source} className="link-row">
                <SlotIcon slot="ticket.source" size={15} />
                <span className="link-txt"><b><T id="ticketSource" /></b><small><T id="ticketSourceNote" /></small></span>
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
                  <div
                    role="button"
                    tabIndex={0}
                    className={`soc-row${qrOpen === soc.qr ? ' is-on' : ''}`}
                    onClick={() => { if (!editing) setQrOpen(qrOpen === soc.qr ? null : soc.qr); }}
                    onKeyDown={(e) => { if (!editing && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setQrOpen(qrOpen === soc.qr ? null : soc.qr); } }}
                  >
                    <SlotIcon slot={soc.slot} size={15} />
                    <span className="soc-name"><T id={soc.labelKey} /></span>
                    <QrCode size={11} className="ico ico-end" />
                  </div>
                ) : (
                  <Ext href={soc.href} className="soc-row">
                    <SlotIcon slot={soc.slot} size={15} />
                    <span className="soc-name"><T id={soc.labelKey} /></span>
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
            <p className="m-kicker"><T id="navTitle" /></p>
            <div className="nav-grid">
              {SITE_LINKS.map(([key, href]) => (
                <Ext key={key} href={href} className="nav-link"><T id={key} /><ArrowUpRight size={10} className="ico" /></Ext>
              ))}
            </div>
            <div className="imprint">
              <p><T id="copyright" /></p>
              <p><Ext href={LINKS.icp}><T id="icp" /></Ext></p>
              <p><Ext href={LINKS.como}><T id="credit" /></Ext></p>
              <p><T id="rebuilt" /></p>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Ctx.Provider value={ctxValue}>
      <div className={`site${editing ? ' is-editing' : ''}`} ref={rootRef}>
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
          <a className="brand" href={LINKS.home} target="_blank" rel="noreferrer" onClick={(e) => { if (editing) e.preventDefault(); }}>
            <span className="brand-mark">W</span>
            <T id="brand" className="brand-txt" />
          </a>
          <div className="top-mid"><T id="topPath" /></div>
          <div className="top-right">
            <Ext href={LINKS.source} className="top-link"><T id="sourceLink" /><ArrowUpRight size={11} className="ico" /></Ext>
            <button type="button" className="edit-btn" onClick={() => (editing ? saveEdit() : startEdit())}>
              {editing ? <><Save size={13} /> 保存编辑</> : <><Pencil size={13} /> 编辑页面</>}
            </button>
          </div>
        </header>

        {editing && (
          <div className="editbar" role="status">
            <span className="editbar-dot" />
            <span className="editbar-text">编辑模式：点击文字直接修改 · 点击图标可更换</span>
            <button type="button" className="editbar-btn" onClick={exportHtml}><Download size={12} /> 导出网页</button>
            <button type="button" className="editbar-btn" onClick={resetEdit}><RotateCcw size={12} /> 恢复初始</button>
            <button type="button" className="editbar-btn" onClick={() => { setEditing(false); setPicker(null); }}><X size={12} /> 退出</button>
          </div>
        )}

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
                const cap = focused ? `FIG. 05.${workFocus + 1} / ${copy[WORKS[workFocus].key]}` : s.caption;
                const alt = focused ? `${copy[WORKS[workFocus].key]} — ${copy[WORKS[workFocus].metaKey]}` : cap;
                return (
                  <figure
                    key={s.id}
                    className={`card${isActive ? ' is-active' : ''}${s.paper ? ' is-paper' : ''}${isWorks ? ' is-works' : ''}`}
                    style={cardStyle(d)}
                    aria-hidden={ad > 1 ? 'true' : undefined}
                    onClick={() => {
                      if (editing) return;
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

          <div className="meta-dock m-scroll">
            <aside className={`meta m-left meta-in ${dirClass}`} key={`l-${slide.id}`}>{renderLeft()}</aside>
            <aside className={`meta m-right meta-in ${dirClass}`} key={`r-${slide.id}`}>{renderRight()}</aside>
          </div>

          {slide.id === 'follow' && qrOpen && (
            <div className="qr-pop" role="dialog" aria-label="二维码">
              <img src={qrOpen === 'wechat' ? IMAGES.qrWechat : IMAGES.qrMini} alt={qrOpen === 'wechat' ? copy.followWechat : copy.followMini} />
              <p><T id={qrOpen === 'wechat' ? 'qrWechatNote' : 'qrMiniNote'} /></p>
              <button type="button" aria-label="关闭二维码" onClick={() => setQrOpen(null)}><X size={12} /></button>
            </div>
          )}

          <div className="pager">
            <button type="button" onClick={() => step(-1)} aria-label="上一章节"><ChevronUp size={16} /></button>
            <div className="pager-count"><b>{slide.fig}</b><span>/{String(total).padStart(2, '0')}</span></div>
            <div className="pager-bar" aria-hidden="true"><i style={{ height: `${((index + 1) / total) * 100}%` }} /></div>
            <button type="button" onClick={() => step(1)} aria-label="下一章节"><ChevronDown size={16} /></button>
          </div>

          {hintVisible && !editing && <div className="hint"><span className="hint-dot" /><T id="hint" /></div>}
        </main>

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1, 2, 3].map((k) => (
              <span className="ticker-item" key={k}><T id="marquee" /></span>
            ))}
          </div>
        </div>

        <footer className="sheet" aria-label="章节索引">
          {COLUMNS.map((col) => (
            <section className={`col col-${col.id}`} key={col.id}>
              <header className="col-head">
                <b><T id={col.enKey} /></b>
                <span><T id={col.labelKey} /></span>
              </header>
              <div className="col-chips">
                {col.slideIds.map((sid) => {
                  const i = SLIDES.findIndex((s) => s.id === sid);
                  const s = SLIDES[i];
                  const active = index === i;
                  return (
                    <div
                      key={sid}
                      role="button"
                      tabIndex={0}
                      aria-pressed={active}
                      className={`chip${active ? ' is-active' : ''}${sid === 'contact' ? ' chip-pin' : ''}`}
                      onClick={() => { if (!editing) goTo(i); }}
                      onKeyDown={(e) => {
                        if (editing) return;
                        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(i); }
                      }}
                    >
                      <T id={s.chipKey} />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </footer>

        {picker && (
          <div className="picker-layer" onClick={() => setPicker(null)}>
            <div className="picker" role="dialog" aria-label="选择图标" onClick={(e) => e.stopPropagation()}>
              <header>
                <b>选择图标</b>
                <span>{picker}</span>
                <button type="button" aria-label="关闭" onClick={() => setPicker(null)}><X size={14} /></button>
              </header>
              <div className="picker-grid">
                {ICON_NAMES.map((name) => (
                  <button
                    key={name}
                    type="button"
                    title={name}
                    className={`picker-item${icons[picker] === name ? ' is-on' : ''}`}
                    onClick={() => pickIcon(name)}
                  >
                    <ItemIcon name={name} size={18} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {toast && <div className="toast" role="status">{toast}</div>}
      </div>
    </Ctx.Provider>
  );
}
