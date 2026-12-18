import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, AudioLines, CalendarDays, Clock3, MapPin, Pencil, RotateCcw, Save, Ticket, X } from 'lucide-react';
import './style.css';

const initial = {
  title: '计算万千世界', subtitle: '西岸美术馆与蓬皮杜中心\n五年展陈合作项目特展单元', room: '展厅 3', ticket: '前往购票',
  intro: '短短几十年间，计算机技术逐渐渗透到日常生活的方方面面。这一现象对艺术、设计和建筑产生了怎样的影响？从生成艺术的诞生到非同质化代币（NFT），从数据处理到 3D 打印物件，本次“计算万千世界”展览将回溯一部数字创作的国际史。',
  more: '展览横跨各种媒介与学科，邀请观众探索物理世界、想象世界与虚拟世界之间的多重关系。艺术家、设计师和建筑师以兼具创新与思辨的视角，引领我们探索这些发展历程已逾 75 载的万千新世界。', dates: '2026.09.24 — 2027.02.14', hours: '周二至周日 11:00 — 18:00 · 每周一闭馆', address: '上海市徐汇区龙腾大道 2600 号', artists: '计算机艺术 · 机器生命 · 数字建筑 · 生成图像',
};
const icons = { calendar: CalendarDays, clock: Clock3, map: MapPin, ticket: Ticket, sound: AudioLines, up: ArrowUpRight };
function App() {
  const [data, setData] = useState(() => { try { return { ...initial, ...JSON.parse(localStorage.getItem('cw-content') || '{}') }; } catch { return initial; } });
  const [editing, setEditing] = useState(false); const [active, setActive] = useState('展览'); const [mouse, setMouse] = useState({ x: 50, y: 50 }); const [sound, setSound] = useState(false);
  useEffect(() => { document.title = `${data.title} — 西岸美术馆`; }, [data.title]);
  const edit = (key, value) => setData(v => ({ ...v, [key]: value }));
  const save = () => { localStorage.setItem('cw-content', JSON.stringify(data)); setEditing(false); };
  const reset = () => { setData(initial); localStorage.removeItem('cw-content'); };
  const editAttrs = key => editing ? { contentEditable: true, suppressContentEditableWarning: true, onBlur: e => edit(key, e.currentTarget.innerText), spellCheck: false } : {};
  return <main onMouseMove={e => { const r=e.currentTarget.getBoundingClientRect(); setMouse({x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100}); }} style={{'--mx':`${mouse.x}%`,'--my':`${mouse.y}%`}}>
    <div className="grain"/><header className="topbar"><a className="brand" href="#top"><span className="brand-mark">W</span><span>西岸美术馆<small>WEST BUND MUSEUM</small></span></a><div className="top-actions"><span className="edition">展览 · 2026—27</span><button className="edit-toggle" onClick={()=>editing?save():setEditing(true)}>{editing?<><Save size={14}/> 保存编辑</>:<><Pencil size={14}/> 编辑页面</>}</button></div></header>
    {editing&&<div className="edit-note"><span>编辑模式已开启 · 点击文字即可修改</span><button onClick={reset}><RotateCcw size={13}/>恢复原文</button></div>}
    <section className="hero" id="top"><div className="hero-meta"><span>展览 / Exhibition</span><span>01 — 05</span></div><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-title-wrap"><p className="eyebrow">A JOURNEY THROUGH DIGITAL CULTURE</p><h1 {...editAttrs('title')}>{data.title}</h1><div className="hero-sub" {...editAttrs('subtitle')}>{data.subtitle}</div></div>
      <div className="art-stage" aria-label="动态数字艺术装置"><div className="stage-halo"/><div className="stage-grid"/><div className="floating-cube cube-a"><i/><i/><i/></div><div className="floating-cube cube-b"><i/><i/><i/></div><div className="scanline"/><div className="stage-caption"><span>FIG. 01 / MACHINE DREAMS</span><span>31°10′ N — 121°27′ E</span></div><div className="stage-noise">010010<br/>101101<br/>001101</div></div>
      <div className="hero-bottom"><span>物理世界 / 想象世界 / 虚拟世界</span><a href="#story">向下探索 <ArrowDown size={14}/></a></div>
    </section>
    <nav className="section-nav">{['展览','艺术家','参观信息'].map((item,i)=><a className={active===item?'selected':''} href={i===0?'#story':i===1?'#artists':'#visit'} onClick={()=>setActive(item)} key={item}><span>0{i+1}</span>{item}</a>)}<a href="https://www.wbmshanghai.com/" target="_blank" rel="noreferrer">西岸美术馆 <ArrowUpRight size={13}/></a></nav>
    <section className="story section-pad" id="story"><div className="section-label"><span>01 / 展览前言</span><span>COMPUTER WORLDS</span></div><div className="story-grid"><div><p className="kicker">当机器开始想象</p><h2>我们如何<br/><em>与计算共处？</em></h2><div className="story-copy"><p {...editAttrs('intro')}>{data.intro}</p><p {...editAttrs('more')}>{data.more}</p></div><div className="room-pill"><span className="pulse"/><span {...editAttrs('room')}>{data.room}</span><span>—</span><span>数字创作国际史</span></div></div><div className="story-art"><div className="art-window"><div className="window-top"><span>○ ○ ○</span><span>COMPUTER WORLDS / 2026</span><span>↗</span></div><div className="gallery-scene"><div className="gallery-wall"><div className="frame f1"/><div className="frame f2"/><div className="frame f3"/></div><div className="gallery-floor"/><div className="plinth"><div className="plinth-art">{Array.from({length:8},(_,i)=><b key={i}/>)}</div></div><div className="gallery-light"/></div><div className="window-foot"><span>西岸美术馆 · 展厅 3</span><span>展览现场 <ArrowUpRight size={12}/></span></div></div><div className="art-index">FIG. A<br/>THE NEW<br/>LANDSCAPE</div></div></div></section>
    <section className="artists section-pad" id="artists"><div className="section-label"><span>02 / 思想地图</span><span>ART / DESIGN / ARCHITECTURE</span></div><div className="artists-head"><h2>跨越媒介，<br/><em>连接万物。</em></h2><p {...editAttrs('artists')}>{data.artists}</p></div><div className="topic-row">{['生成艺术','数据与图像','机器生命','数字建筑','虚拟世界'].map((x,i)=><div className="topic" key={x}><span>0{i+1}</span><b>{x}</b><ArrowUpRight size={16}/></div>)}</div></section>
    <section className="visit section-pad" id="visit"><div className="section-label"><span>03 / 计划你的参观</span><span>PLAN YOUR VISIT</span></div><div className="visit-grid"><div><p className="kicker">展期 · 西岸美术馆</p><h2 {...editAttrs('dates')}>{data.dates}</h2><a className="ticket-button" href="https://www.wbmshanghai.com/" target="_blank" rel="noreferrer"><span {...editAttrs('ticket')}>{data.ticket}</span><Ticket size={17}/></a></div><div className="visit-details"><div><CalendarDays/><span>开放时间</span><p {...editAttrs('hours')}>{data.hours}</p></div><div><MapPin/><span>展览地点</span><p {...editAttrs('address')}>西岸美术馆<br/>{data.address}</p></div></div></div></section>
    <footer><a className="brand" href="#top"><span className="brand-mark">W</span><span>西岸美术馆<small>WEST BUND MUSEUM</small></span></a><div className="footer-right"><button onClick={()=>setSound(!sound)} aria-label="切换声音"><AudioLines size={16}/><span>{sound?'声音开启':'声音关闭'}</span></button><span>© 2025 西岸美术馆</span><a href="#top">回到顶部 ↑</a></div></footer>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>);
