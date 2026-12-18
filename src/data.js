import keyvisual from './assets/keyvisual.jpg';
import mapSvg from './assets/map.svg';
import qrWechat from './assets/qr-wechat.jpg';
import qrMini from './assets/qr-mini.jpg';
import w1 from './assets/works/w1.jpg';
import w2 from './assets/works/w2.jpg';
import w3 from './assets/works/w3.jpg';
import w4 from './assets/works/w4.jpg';
import w5 from './assets/works/w5.jpg';
import w6 from './assets/works/w6.jpg';

export const IMAGES = { key: keyvisual, map: mapSvg, w1, w2, w3, w4, w5, w6, qrWechat, qrMini };

const BASE = 'https://wbmshanghai.com/zh-hans';

export const LINKS = {
  home: 'https://wbmshanghai.com/',
  source: `${BASE}/exhibition/1615-event-computer-worlds`,
  exhibition: `${BASE}/exhibition`,
  activity: `${BASE}/activity`,
  research: `${BASE}/research_project`,
  visit: `${BASE}/page/visit`,
  ticket: `${BASE}/page/Ticket%20Purchase%20Information`,
  membership: `${BASE}/page/membership`,
  museum: `${BASE}/page/westbundmuseum`,
  project: `${BASE}/page/Centre-Pompidou-x-West-Bund-Museum-Project`,
  organizerPompidou: `${BASE}/152-party`,
  organizerWestbund: `${BASE}/151-party`,
  curator1: `${BASE}/1702-party`,
  curator2: `${BASE}/1703-party`,
  curator3: `${BASE}/1790-party`,
  artist: `${BASE}/1156-party`,
  icp: 'https://beian.miit.gov.cn/',
  como: 'https://www.comonetwork.com/',
  xhs: 'https://www.xiaohongshu.com/user/profile/605cbf1d000000000101da23?xhsshare=CopyLink&appuid=556974b958944641c107bdaf&apptime=1627',
  weibo: 'https://weibo.com/u/7297069972',
  instagram: 'https://www.instagram.com/westbundmuseum/',
  bilibili: 'https://space.bilibili.com/626767237?spm_id_from=333.337.0.0',
};

export const DEFAULT_COPY = {
  brand: '西岸美术馆 × 蓬皮杜中心',
  topPath: 'wbmshanghai.com / exhibition / computer-worlds',
  sourceLink: '原站',
  title: '计算万千世界',
  titleEn: 'COMPUTER WORLDS',
  subtitle: '西岸美术馆与蓬皮杜中心五年展陈合作项目特展单元',
  room: '展厅 3',
  ticket: '前往购票',
  dates: '2026.09.24 — 2027.02.14',
  intro1: '短短几十年间，计算机技术逐渐渗透到日常生活的方方面面。这一现象对艺术、设计和建筑产生了怎样的影响？从生成艺术的诞生到非同质化代币（NFT），从数据处理到 3D 打印物件，本次“计算万千世界”展览将回溯一部数字创作的国际史。',
  intro2: '展览横跨各种媒介与学科，邀请观众探索物理世界、想象世界与虚拟世界之间的多重关系。此次展览中的众多艺术家，或探究人工智能、机器与生命体之间的联结，或探讨思想、图像与人的互联共生等当代议题。艺术家、设计师和建筑师以兼具创新与思辨的视角，引领我们探索这些发展历程已逾 75 载的万千新世界。',

  colContextEn: 'CONTEXT', colContext: '语境',
  colArtistsEn: 'ARTISTS', colArtists: '艺术家',
  colInfoEn: 'INFO', colInfo: '信息',
  chipIntro: '展览前言', chipCurators: '策展团队', chipOrganizers: '主办机构',
  chipArtist: '徐文恺', chipWorks: '作品索引',
  chipVisit: '参观信息', chipTicket: '前往购票', chipFollow: '关注我们', chipContact: '联系我们',

  marquee: '计算万千世界 ✦ COMPUTER WORLDS ✦ 2026.09.24 — 2027.02.14 ✦ 西岸美术馆 · 展厅 3 ✦ 物理世界 / 想象世界 / 虚拟世界 ✦ ',
  hint: '滚轮 · 拖拽 · ↑ ↓ 切换章节',

  curatorsKicker: '策展团队 · CURATORS',
  curatorsTitle: '策展团队',
  curatorsNote: '以下策展人名单据原展览页信息整理。',
  curator1: '卡米尔·朗格卢瓦', curator2: '奥利维耶·泽图恩', curator3: '亚伦·S.·戴维森与梅丽莎·杜宾', curator4: '菲利普·贝蒂内利',

  orgKicker: '主办机构 · ORGANIZERS',
  orgTitle: '西岸美术馆 × 蓬皮杜中心',
  orgNote: '“西岸美术馆与蓬皮杜中心五年展陈合作项目”特展单元，由两家机构联合主办。',
  org1Role: '主办', org1: '蓬皮杜中心', org2Role: '主办', org2: '西岸美术馆', org3Role: '合作项目', org3: '五年展陈合作项目',

  artistKicker: '参展艺术家 · ARTIST',
  artistTitle: '徐文恺 Aaajiao',
  artistBio: '徐文恺（Aaajiao），艺术家，工作生活于柏林与上海。其创作长期围绕互联网文化、数据与算法展开，探讨技术如何塑造个体感知与图像生产。',
  artistName: '徐文恺', artistEn: 'Aaajiao',
  artistFact1: '工作生活于柏林与上海',
  artistFact2: '互联网文化 · 数据 · 算法',
  artistLink: '原站艺术家页',

  worksKicker: '作品索引 · WORKS',
  worksTitle: '主视觉作品',
  worksNote: '以下作品与版权信息整理自原展览页主视觉；点击条目可切换图版。',
  work1: 'Computer City', work1Meta: 'Archigram · 1964',
  work2: 'Canyon', work2Meta: '万杨 · 2019',
  work3: 'VoxelChair v1.0', work3Meta: 'Manuel Jimenez Garcia & Gilles Retsin · 2016',
  work4: 'iMac', work4Meta: 'Jonathan Ive · 1997–1998',
  work5: 'P-453 AD/4', work5Meta: 'Manfred Mohr · 1990',
  work6: 'Rugture – Adaptive', work6Meta: 'Kourosh Asgar-Irani · 2019',
  worksCredit: '图版裁切自官方主视觉，顺序对应原展览页版权信息',

  visitKicker: '参观信息 · VISIT',
  visitTitle: '展厅 3 · 西岸美术馆',
  datesLabel: '展期', hoursLabel: '开放时间', addressLabel: '地址', phoneLabel: '前台电话',
  hours: '周二至周日 11:00 — 18:00',
  closed: '每周一闭馆（包括所有公共区域，餐饮及书店等配套服务）',
  address: '上海市徐汇区龙腾大道 2600 号',
  phone: '021-31011015',
  chaptersTitle: '展厅 3 · 七个章节',
  ch1: '计算之形', ch2: '像素美学', ch3: '数字工艺', ch4: '代码、图像与数字书写', ch5: '数字生态', ch6: '流量与网络', ch7: '智能数据？',
  mapNote: '展览平面图 · 据原展览页',

  ticketKicker: '前往购票 · TICKETS',
  ticketTitle: '前往购票',
  ticketNote: '购票信息与展览年卡请见西岸美术馆官方渠道。',
  ticketCta: '前往购票', ticketBuy: '购票信息', ticketBuyNote: '西岸美术馆官方购票信息',
  ticketCard: '展览年卡', ticketCardNote: '展览年卡办理与权益',
  ticketSource: '原展览页', ticketSourceNote: 'wbmshanghai.com 原展览页',

  followKicker: '关注我们 · FOLLOW',
  followTitle: '关注西岸美术馆',
  followNote: '获取展览、公教与美术馆最新动态；点击微信条目可查看二维码。',
  followWechat: '微信公众号', followMini: '微信小程序', followXhs: '小红书', followWeibo: '新浪微博', followIns: 'Instagram', followBili: '哔哩哔哩',
  qrWechatNote: '微信扫码 · 关注微信公众号', qrMiniNote: '微信扫码 · 打开小程序',

  contactKicker: '联系我们 · CONTACT',
  contactTitle: '西岸美术馆',
  contactEn: 'WEST BUND MUSEUM',
  navTitle: '原站导航',
  navExhibition: '展览', navActivity: '公教', navResearch: '研究', navVisit: '参观指南', navTicket: '购票信息', navCard: '展览年卡', navMuseum: '西岸美术馆', navProject: '五年展陈合作项目',
  copyright: '© 2025 西岸美术馆 版权所有',
  icp: '沪ICP备18000205号-3',
  credit: '原站设计开发：COMO NETWORK',
  rebuilt: '互动重构：React + Vite',
  sourceLink2: '查看原展览页',
};

export const DEFAULT_ICONS = {
  'intro.ticket': 'ticket',
  'visit.ticket': 'ticket',
  'visit.dates': 'calendar',
  'visit.hours': 'clock',
  'visit.address': 'pin',
  'visit.phone': 'phone',
  'ticket.buy': 'ticket',
  'ticket.card': 'card',
  'ticket.source': 'arrowUpRight',
  'contact.address': 'pin',
  'contact.phone': 'phone',
  'contact.hours': 'clock',
  'social.wechat': 'chat',
  'social.mini': 'qr',
  'social.xhs': 'book',
  'social.weibo': 'at',
  'social.ins': 'camera',
  'social.bili': 'play',
};

export const SLIDES = [
  { id: 'intro', col: 0, chipKey: 'chipIntro', glyph: '万千世界', latin: 'COMPUTER WORLDS', img: IMAGES.key, caption: 'KEY VISUAL / 主视觉', fig: '01' },
  { id: 'curators', col: 0, chipKey: 'chipCurators', glyph: '策展', latin: 'CURATORS', img: IMAGES.w2, caption: 'FIG. 02 / CURATORS', fig: '02' },
  { id: 'organizers', col: 0, chipKey: 'chipOrganizers', glyph: '机构', latin: 'ORGANIZERS', img: IMAGES.w5, caption: 'FIG. 03 / ORGANIZERS', fig: '03' },
  { id: 'artist', col: 1, chipKey: 'chipArtist', glyph: '文恺', latin: 'ARTIST', img: IMAGES.w6, caption: 'FIG. 04 / ARTIST', fig: '04' },
  { id: 'works', col: 1, chipKey: 'chipWorks', glyph: '作品', latin: 'WORKS', img: IMAGES.key, caption: 'FIG. 05 / WORKS INDEX', fig: '05' },
  { id: 'visit', col: 2, chipKey: 'chipVisit', glyph: '参观', latin: 'VISIT', img: IMAGES.map, caption: '展厅 3 平面图 / FLOOR PLAN', fig: '06', paper: true },
  { id: 'ticket', col: 2, chipKey: 'chipTicket', glyph: '购票', latin: 'TICKETS', img: IMAGES.w4, caption: 'FIG. 07 / TICKETS', fig: '07' },
  { id: 'follow', col: 2, chipKey: 'chipFollow', glyph: '关注', latin: 'FOLLOW', img: IMAGES.w3, caption: 'FIG. 08 / FOLLOW', fig: '08' },
  { id: 'contact', col: 2, chipKey: 'chipContact', glyph: '联系', latin: 'CONTACT', img: IMAGES.w1, caption: 'FIG. 09 / CONTACT', fig: '09' },
];

export const COLUMNS = [
  { id: 'context', enKey: 'colContextEn', labelKey: 'colContext', slideIds: ['intro', 'curators', 'organizers'] },
  { id: 'artists', enKey: 'colArtistsEn', labelKey: 'colArtists', slideIds: ['artist', 'works'] },
  { id: 'info', enKey: 'colInfoEn', labelKey: 'colInfo', slideIds: ['visit', 'ticket', 'follow', 'contact'] },
];

export const WORKS = [
  { key: 'work1', metaKey: 'work1Meta', img: w2 },
  { key: 'work2', metaKey: 'work2Meta', img: w6 },
  { key: 'work3', metaKey: 'work3Meta', img: w3 },
  { key: 'work4', metaKey: 'work4Meta', img: w4 },
  { key: 'work5', metaKey: 'work5Meta', img: w5 },
  { key: 'work6', metaKey: 'work6Meta', img: w1 },
];

export const CURATORS = [
  { key: 'curator1', href: LINKS.curator1 },
  { key: 'curator2', href: LINKS.curator2 },
  { key: 'curator3', href: LINKS.curator3 },
  { key: 'curator4', href: null },
];

export const CHAPTER_KEYS = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'];

export const SOCIALS = [
  { id: 'wechat', labelKey: 'followWechat', slot: 'social.wechat', qr: 'wechat' },
  { id: 'mini', labelKey: 'followMini', slot: 'social.mini', qr: 'mini' },
  { id: 'xhs', labelKey: 'followXhs', slot: 'social.xhs', href: LINKS.xhs },
  { id: 'weibo', labelKey: 'followWeibo', slot: 'social.weibo', href: LINKS.weibo },
  { id: 'ins', labelKey: 'followIns', slot: 'social.ins', href: LINKS.instagram },
  { id: 'bili', labelKey: 'followBili', slot: 'social.bili', href: LINKS.bilibili },
];

export const SITE_LINKS = [
  ['navExhibition', LINKS.exhibition],
  ['navActivity', LINKS.activity],
  ['navResearch', LINKS.research],
  ['navVisit', LINKS.visit],
  ['navTicket', LINKS.ticket],
  ['navCard', LINKS.membership],
  ['navMuseum', LINKS.museum],
  ['navProject', LINKS.project],
];
