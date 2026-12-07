// ---------- หุ้นสหรัฐ vs S&P500 (ข้อมูลฝังจาก stockanalysis.com ดึงเมื่อ 2026-12-05 ถึง 07 ราคาปิด 4 ธ.ค. 2026)
const STK_ASOF = '2026-12-04', STK_FETCHED = '2026-12-07';
// p4 = ปิด 4 ธ.ค. · p3 = ปิด 3 ธ.ค. · pm = ปิด 4 พ.ย. · y1 = เปลี่ยนแปลงราคา 52 สัปดาห์ (ไม่รวมปันผล) · pe/fpe = P/E ย้อนหลัง/ล่วงหน้า · dy = ปันผล % · cap = มูลค่าตลาด
const STK = [
 {t:'SPY', name:'SPDR S&P 500 ETF (ตัวเทียบตลาด)', sec:'ตลาดรวม', p4:728.08, p3:739.18, pm:766.81, y1:7.61, y1n:'รวมปันผล', pe:22.40, fpe:18.01, dy:1.04, cap:null, url:'https://stockanalysis.com/etf/spy/'},
 {t:'AAPL', name:'Apple', sec:'เทคโนโลยี', p4:345.87, p3:346.85, pm:349.51, y1:21.72, pe:38.52, fpe:36.72, dy:0.31, cap:'5.03T'},
 {t:'MSFT', name:'Microsoft', sec:'เทคโนโลยี', p4:450.00, p3:467.11, pm:555.80, y1:-5.80, pe:23.50, fpe:21.66, dy:0.87, cap:'3.34T'},
 {t:'NVDA', name:'NVIDIA', sec:'ชิป', p4:138.81, p3:150.57, pm:200.13, y1:-22.71, pe:14.91, fpe:9.59, dy:0.72, cap:'3.35T'},
 {t:'AMZN', name:'Amazon', sec:'อีคอมเมิร์ซ/คลาวด์', p4:254.52, p3:258.78, pm:266.03, y1:9.53, pe:20.57, fpe:25.73, dy:0, cap:'2.75T'},
 {t:'GOOGL', name:'Alphabet (Class A)', sec:'อินเทอร์เน็ต', p4:285.39, p3:291.71, pm:288.93, y1:-10.71, pe:14.92, fpe:20.76, dy:0.31, cap:'3.51T'},
 {t:'META', name:'Meta Platforms', sec:'อินเทอร์เน็ต', p4:625.70, p3:627.51, pm:630.00, y1:-2.17, pe:21.34, fpe:19.25, dy:0.34, cap:'1.60T'},
 {t:'TSLA', name:'Tesla', sec:'รถยนต์ไฟฟ้า', p4:410.65, p3:424.76, pm:385.19, y1:-8.08, pe:451.17, fpe:193.10, dy:0, cap:'1.62T'},
 {t:'JPM', name:'JPMorgan Chase', sec:'ธนาคาร', p4:317.85, p3:320.91, pm:352.11, y1:1.83, pe:13.35, fpe:12.74, dy:2.08, cap:'844B'},
 {t:'LLY', name:'Eli Lilly', sec:'ยา/สุขภาพ', p4:1424.07, p3:1390.95, pm:1417.99, y1:37.78, pe:46.22, fpe:30.34, dy:0.49, cap:'1.27T'},
 {t:'XOM', name:'ExxonMobil', sec:'พลังงาน', p4:162.30, p3:161.37, pm:169.27, y1:39.57, y1n:'ตัวเลข 52 สัปดาห์ ณ 28 พ.ย. (หน้าที่เก็บไว้เก่ากว่าตัวอื่น)', pe:16.51, fpe:11.36, dy:2.67, cap:'653B'}
];
STK.forEach(s => { s.d1 = (s.p4 / s.p3 - 1) * 100; s.m1 = (s.p4 / s.pm - 1) * 100; s.url = s.url || 'https://stockanalysis.com/stocks/' + s.t.toLowerCase() + '/'; });
const STK_SPY = STK[0], STK_ONLY = STK.slice(1);
let stkP = 'm1', stkQ = '', stkSort = {k:'ex', d:-1}, stkOpen = null;
const sPct = v => v === null || v === undefined ? '–' : (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%';
const sRet = (s, k) => s[k === '1y' ? 'y1' : k];
const sHeld = s => S.insts.find(i => String(i.name || '').trim().toUpperCase() === s.t);
const sMatch = s => { const q = stkQ.split(',').map(x => x.trim().toUpperCase()).filter(Boolean); return q.length ? q.includes(s.t) : null; };
function sHeat(s, k){ if (s === STK_SPY) return 'transparent'; const sc = {d1:4, m1:12, y1:30}[k], t = Math.max(-1, Math.min(1, (sRet(s, k) - sRet(STK_SPY, k)) / sc)); return t >= 0 ? mixHex('#0E1519', '#1F7A44', t) : mixHex('#0E1519', '#8A2A2A', -t); }
function renderStk(){
  const k = stkP, kn = {d1:'1 วัน', m1:'1 เดือน (4 พ.ย. – 4 ธ.ค.)', y1:'1 ปี'}[k], spy = sRet(STK_SPY, k);
  const ex = s => sRet(s, k) - spy, win = STK_ONLY.filter(s => ex(s) > 0), lose = STK_ONLY.filter(s => ex(s) <= 0), sorted = STK_ONLY.slice().sort((a, b) => ex(b) - ex(a));
  const best = sorted[0], worst = sorted[sorted.length - 1];
  const cols = [['t', 'หุ้น'], ['d1', '1 วัน'], ['m1', '1 เดือน'], ['y1', '1 ปี'], ['ex', 'เทียบ S&P'], ['pe', 'P/E'], ['dy', 'ปันผล']];
  const val = (s, c) => c === 'ex' ? ex(s) : c === 't' ? s.t : s[c];
  let rows = STK_ONLY.slice().sort((a, b) => { const x = val(a, stkSort.k), y = val(b, stkSort.k); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * stkSort.d; });
  const m = rows.filter(s => sMatch(s) === true); if (stkQ.trim()) rows = m.concat(rows.filter(s => sMatch(s) !== true));
  const tr = s => { const e = ex(s), hi = sMatch(s) === true, dim = stkQ.trim() && !hi;
    return '<tr style="' + (dim ? 'opacity:.35;' : '') + (hi ? 'outline:2px solid #35E0B5;' : '') + '"><td class="sticky"><button class="lnk" data-stk="' + s.t + '"><b class="mono">' + s.t + '</b>' + (sHeld(s) ? ' <span class="held" title="คุณถืออยู่">●</span>' : '') + '</button></td>' +
      ['d1', 'm1', 'y1'].map(c => '<td class="mono" style="background:' + sHeat(s, c) + '">' + sPct(s[c]) + (c === 'y1' && s.y1n ? '*' : '') + '</td>').join('') +
      '<td class="mono" style="color:' + (e >= 0 ? '#2FD96B' : '#FF7B7B') + '">' + (e >= 0 ? 'ชนะ ' : 'แพ้ ') + Math.abs(e).toFixed(1) + '</td><td class="mono">' + s.pe.toFixed(1) + '</td><td class="mono">' + (s.dy ? s.dy.toFixed(2) + '%' : '–') + '</td></tr>'; };
  const sp = STK_SPY, spRow = '<tr class="base"><td class="sticky"><button class="lnk" data-stk="SPY"><b class="mono">SPY</b></button></td><td class="mono">' + sPct(sp.d1) + '</td><td class="mono">' + sPct(sp.m1) + '</td><td class="mono">' + sPct(sp.y1) + '*</td><td><span class="lb" style="border-color:#93A9B3;color:#93A9B3">ตัวเทียบ</span></td><td class="mono">' + sp.pe.toFixed(1) + '</td><td class="mono">' + sp.dy.toFixed(2) + '%</td></tr>';
  const card = (ttl, s, col) => '<button class="kcard" ' + (s ? 'data-stk="' + s.t + '"' : 'disabled') + '><div class="kn">' + ttl + '</div><div class="kv mono" style="color:' + col + '">' + (s ? s.t : '–') + '</div><div class="mono">' + (s ? sPct(sRet(s, k)) : '–') + '</div><div class="mut kn2 mono">S&amp;P500 ' + sPct(spy) + '</div></button>';
  let h = '<div class="etfhead"><h1>หุ้นสหรัฐ vs S&amp;P500</h1><div class="mut">ราคาปิด ' + thDate(STK_ASOF) + ' · ดึงข้อมูล ' + thDate(STK_FETCHED) + ' · แหล่ง stockanalysis.com</div></div>' +
    '<div class="card"><div class="seg" role="group" aria-label="ช่วงเวลา"><button data-sp="d1" aria-pressed="' + (k === 'd1') + '">1 วัน</button><button data-sp="m1" aria-pressed="' + (k === 'm1') + '">1 เดือน</button><button data-sp="y1" aria-pressed="' + (k === 'y1') + '">1 ปี</button></div><div class="mut mono">ช่วงที่เทียบ: ' + kn + ' · S&amp;P500 (SPY) ' + sPct(spy) + '</div>' +
    '<label>เน้นหุ้นที่ถือ (พิมพ์ Ticker คั่นด้วย ,)<input id="stkQ" value="' + esc(stkQ) + '" placeholder="เช่น AAPL, NVDA" autocomplete="off" autocapitalize="characters"></label>' + (STK_ONLY.some(sHeld) ? '<div class="row"><button data-sheld="1">เน้นหุ้นที่ฉันถือ (' + STK_ONLY.filter(sHeld).map(s => s.t).join(', ') + ')</button></div>' : '') + '</div>' +
    '<div class="g2">' + card('ชนะตลาดมากสุด', best && ex(best) > 0 ? best : null, '#2FD96B') + card('แพ้ตลาดมากสุด', worst && ex(worst) < 0 ? worst : null, '#FF7B7B') + '</div>' +
    '<div class="card"><h2>ชนะ S&amp;P500 กี่ตัว</h2><div class="mono" style="font-size:22px"><b>' + win.length + '</b> จาก ' + STK_ONLY.length + ' ตัว <span class="mut" style="font-size:13px">(ช่วง ' + kn + ')</span></div><div class="mut">ชนะ: ' + (win.map(s => s.t).join(', ') || '–') + '<br>แพ้: ' + (lose.map(s => s.t).join(', ') || '–') + '</div></div>' +
    '<div class="card"><h2>รายละเอียดทุกตัว</h2><div class="mut">สีช่องผลตอบแทน = เทียบกับ SPY ช่วงเดียวกัน (เขียว ชนะ · แดง แพ้) · "เทียบ S&amp;P" = ผลต่างเป็นจุดเปอร์เซ็นต์ของช่วงที่เลือกด้านบน · แตะชื่อหุ้นเพื่อดูรายละเอียด</div><div class="scroll"><table class="etft"><thead><tr>' + cols.map(c => '<th><button class="lnk" data-ssort="' + c[0] + '">' + c[1] + (stkSort.k === c[0] ? (stkSort.d < 0 ? ' ▼' : ' ▲') : '') + '</button></th>').join('') + '</tr></thead><tbody>' + spRow + rows.map(tr).join('') + '</tbody></table></div></div>' +
    '<div class="card"><h2>อ่านอย่างไร และข้อจำกัด</h2><div class="mut">• 1 วัน และ 1 เดือน เป็นการเปลี่ยนของราคาปิด ไม่รวมปันผล · 1 ปี ของหุ้นคือราคา 52 สัปดาห์ (ไม่รวมปันผล) ส่วน S&amp;P500 (SPY) เป็นผลตอบแทนรวมปันผล 7.6% จึงได้เปรียบหุ้นอยู่ราว 1 จุด *<br>• ไม่มีข้อมูลเงินไหลของหุ้นรายตัว (มีเฉพาะกอง ETF) จึงไม่มีป้าย "เงินเข้า/เงินออก" แบบหน้า ETF<br>• เป็นหุ้นใหญ่ ' + STK_ONLY.length + ' ตัวที่ผมเลือกมาเป็นตัวอย่าง ไม่ใช่ทั้งตลาด ถ้าอยากเพิ่มตัวอื่น บอกชื่อ Ticker ผมได้<br>• ข้อมูลเป็นภาพ ณ วันที่ดึง ไม่อัปเดตเอง ไม่ใช่คำแนะนำการลงทุน</div>' + (STK_ONLY.some(s => s.y1n) ? '<div class="mut">* ' + STK_ONLY.filter(s => s.y1n).map(s => s.t + ': ' + s.y1n).join(' · ') + '</div>' : '') +
    STK.map(s => '<div class="item"><a class="lnk" href="' + s.url + '" target="_blank" rel="noopener noreferrer"><b class="mono">' + s.t + '</b> ' + s.url.replace('https://', '') + '</a></div>').join('') + '</div>';
  if (stkOpen){ const s = STK.find(x => x.t === stkOpen), held = sHeld(s); if (s) h += '<div id="sOvl" style="position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:60;display:flex;align-items:flex-end;justify-content:center"><div class="card" style="max-width:560px;width:100%;max-height:80vh;overflow:auto;margin:0;border-radius:18px 18px 0 0"><div class="ch"><h2><span class="mono">' + s.t + '</span> ' + esc(s.name) + '</h2><button id="sClose">ปิด</button></div>' +
    '<div class="mut">' + esc(s.sec) + (s.cap ? ' · มูลค่าตลาด $' + s.cap : '') + '</div><table style="width:100%;font-size:13px"><tbody>' +
    [['ราคาปิด 4 ธ.ค.', '$' + s.p4.toLocaleString('en-US')], ['ราคาปิด 3 ธ.ค. / เปลี่ยน 1 วัน', '$' + s.p3.toLocaleString('en-US') + ' / ' + sPct(s.d1)], ['ราคาปิด 4 พ.ย. / เปลี่ยน 1 เดือน', '$' + s.pm.toLocaleString('en-US') + ' / ' + sPct(s.m1)], ['1 ปี' + (s.y1n ? ' (' + s.y1n + ')' : ' (ราคา)'), sPct(s.y1)], ['เทียบ S&P500 ช่วงที่เลือก', s === STK_SPY ? '–' : (ex(s) >= 0 ? 'ชนะ ' : 'แพ้ ') + Math.abs(ex(s)).toFixed(1) + ' จุด'], ['P/E ย้อนหลัง / ล่วงหน้า', s.pe.toFixed(1) + ' / ' + s.fpe.toFixed(1)], ['ปันผล', s.dy ? s.dy.toFixed(2) + '%' : 'ไม่จ่าย']].map(r => '<tr><td>' + r[0] + '</td><td class="mono" style="text-align:right">' + r[1] + '</td></tr>').join('') + '</tbody></table>' +
    (held ? '<div class="mut">● คุณถือตัวนี้อยู่ในพอร์ต มูลค่า ' + money(num(held.value)) + '</div>' : '') + '<div class="row"><a class="lnk" href="' + s.url + '" target="_blank" rel="noopener noreferrer">เปิดหน้า ' + s.t + ' ใน stockanalysis.com</a></div></div></div>'; }
  $('stk').innerHTML = h;
}
document.addEventListener('click', e => { const t = e.target, q = sel => t.closest && t.closest(sel); let b;
  if (!$('stk') || $('stk').hidden) return;
  if ((b = q('[data-sp]'))){ stkP = b.dataset.sp; return renderAll(); }
  if ((b = q('[data-ssort]'))){ const k = b.dataset.ssort; stkSort = stkSort.k === k ? {k, d:-stkSort.d} : {k, d:k === 't' || k === 'pe' ? 1 : -1}; return renderAll(); }
  if ((b = q('[data-stk]'))){ stkOpen = b.dataset.stk; return renderAll(); }
  if (q('#sClose') || t.id === 'sOvl'){ stkOpen = null; return renderAll(); }
  if (q('[data-sheld]')){ stkQ = STK_ONLY.filter(sHeld).map(s => s.t).join(', '); return renderAll(); } });
document.addEventListener('change', e => { if (e.target && e.target.id === 'stkQ'){ stkQ = e.target.value; setTimeout(renderAll, 0); } });
