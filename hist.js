// ---------- ประวัติความมั่งคั่ง (ว่างในเวอร์ชันสาธารณะ ข้อมูลของคุณเก็บในเบราว์เซอร์หรือ Google Sheet ไม่ใช่ในโค้ด)
const HIST_BUCKETS = [['long','ลงทุนระยะยาว','#35E0B5',100000],['low','สำรอง เสี่ยงต่ำ + หุ้นไทย','#8FA8FF',100000],['foreign','หุ้นต่างประเทศ','#B99CFF',100000],['cash','เงินสำรอง (เงินสด)','#F2D15C',100000],['biz','เงินสดธุรกิจ','#FFB86B',100000]];
const HIST = [];
// ผลรวมที่ชีตเองรายงานไว้ ใช้ตรวจว่าตัวเลขแต่ละกลุ่มรวมกันถูก
const HIST_CHECK = {};
const HIST_RET = {age:30, retireAge:60, goal:10000000, monthly:10000, rate:5, name:'เป้าเกษียณ'};
const histSnap = r => { const b = {long:r[2], low:r[3], foreign:r[4], cash:r[5], biz:r[6]}, nw = r.slice(2).reduce((s,x) => s + x, 0); return {nw:Math.round(nw), port:Math.round(r[2] + r[3] + r[4]), cash:Math.round(r[5] + r[6]), debt:0, b, imp:true, date:r[1]}; };
function histImport(){
  if (!ready || !HIST.length) return 0; S.snaps = S.snaps || {}; let n = 0;
  HIST.forEach(r => { const cur = S.snaps[r[0]]; if (!cur || cur.imp){ S.snaps[r[0]] = histSnap(r); n++; } });
  S.goals = S.goals || []; if (!S.goals.some(g => g.name === HIST_RET.name)) S.goals.push({id:uidNew(), name:HIST_RET.name, amt:HIST_RET.goal, years:HIST_RET.retireAge - HIST_RET.age});
  flush(); return n;
}
function histClear(){ if (!ready) return 0; let n = 0; Object.keys(S.snaps || {}).forEach(k => { if (S.snaps[k].imp){ delete S.snaps[k]; n++; } }); flush(); return n; }
function renderHist(){
  if (typeof mergeUserMonths === 'function') mergeUserMonths();
  const el = $('hist'); if (!el) return;
  const ks = Object.keys(S.snaps || {}).filter(k => S.snaps[k].b).sort();
  if (!ks.length && !HIST.length){ el.innerHTML = ''; return; }
  if (!ks.length){ el.innerHTML = '<div class="card"><h2>ประวัติความมั่งคั่ง</h2><div class="mut">มีข้อมูลย้อนหลัง ' + HIST.length + ' เดือน (มี.ค. 2568 – ต.ค. 2569) จากชีตของคุณ พร้อมนำเข้า จะได้เห็นกราฟการเติบโตแยกตามกลุ่ม ความคืบหน้าแต่ละเป้า และเทียบแผนเกษียณ การนำเข้าไม่แตะพอร์ตปัจจุบัน เงินสำรอง หรือรายการที่คุณจดไว้</div><div class="row"><button class="pri" data-hist="import">นำเข้าประวัติ</button></div><div class="mut" id="histMsg" role="status"></div></div>'; return; }
  const idx = k => Number(k.slice(0,4)) * 12 + Number(k.slice(5,7)) - 1, i0 = idx(ks[0]), N = idx(ks[ks.length - 1]) - i0 + 1, last = S.snaps[ks[ks.length - 1]], first = S.snaps[ks[0]];
  const W = 480, HT = 320, L = 48, R = 8, T = 22, B = 34, mx = Math.max(...ks.map(k => S.snaps[k].nw), 1), step = niceStep(mx), ymax = Math.ceil(mx * 1.05 / step) * step, Y = v => T + (1 - v / ymax) * (HT - T - B), bw = (W - L - R) / N;
  let s = SVGO(W,HT) + 'มูลค่ารวมแยกตามกลุ่มรายเดือน">' + axis(W,HT,L,R,T,B,0,ymax,step);
  ks.forEach(k => { const sn = S.snaps[k], i = idx(k) - i0, x = L + i * bw + bw * 0.12; let acc = 0; HIST_BUCKETS.forEach(b => { const v = sn.b[b[0]] || 0; if (v > 0){ s += '<rect x="' + x.toFixed(1) + '" y="' + Y(acc + v).toFixed(1) + '" width="' + (bw * 0.76).toFixed(1) + '" height="' + (Y(acc) - Y(acc + v)).toFixed(1) + '" fill="' + b[2] + '"/>'; acc += v; } });
    if (i === 0 || i === N - 1 || i % 6 === 0) s += '<text class="t" x="' + (x + bw * 0.38).toFixed(1) + '" y="' + (Y(acc) - 5).toFixed(1) + '" text-anchor="middle" style="font-size:11px">' + short(acc) + '</text>'; });
  for (let i = 0; i < N; i += 3){ const m = (i0 + i) % 12, yr = Math.floor((i0 + i) / 12); s += '<text class="t" x="' + (L + (i + 0.5) * bw).toFixed(1) + '" y="' + (HT - 12) + '" text-anchor="middle" style="font-size:11px">' + MTH[m] + '</text>' + (m === 0 || i === 0 ? '<text class="t" x="' + (L + (i + 0.5) * bw).toFixed(1) + '" y="' + (HT - 1) + '" text-anchor="middle" style="font-size:10px">' + (yr + 543) + '</text>' : ''); }
  s += '</svg>';
  const gain = last.nw - first.nw, months = ks.length - 1, pct = first.nw > 0 ? gain / first.nw * 100 : 0;
  const ch = ks.slice(1).map((k,i) => ({k, d:S.snaps[k].nw - S.snaps[ks[i]].nw})), best = ch.length ? ch.reduce((a,b) => b.d > a.d ? b : a) : null, worst = ch.length ? ch.reduce((a,b) => b.d < a.d ? b : a) : null;
  const goalSum = HIST_BUCKETS.reduce((t,b) => t + b[3], 0), prog = HIST_BUCKETS.map(b => { const v = last.b[b[0]] || 0, p = v / b[3] * 100; return '<div class="rec"><div class="row" style="justify-content:space-between"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + b[2] + ';margin-right:8px"></i>' + b[1] + '</span><b class="mono">' + p.toFixed(0) + '%</b></div><div class="bar"><i style="width:' + Math.min(100, p) + '%;background:' + b[2] + '"></i></div><div class="mut">' + money(v) + ' จากเป้า ' + money(b[3]) + ' · ขาดอีก ' + money(Math.max(0, b[3] - v)) + '</div></div>'; }).join('');
  const yrs = HIST_RET.retireAge - HIST_RET.age, need = needMonthly(last.nw, HIST_RET.rate, HIST_RET.goal, yrs * 12), proj = project(last.nw, HIST_RET.monthly, HIST_RET.rate, yrs * 12)[yrs * 12];
  el.innerHTML = '<h2 class="sec">ประวัติความมั่งคั่ง</h2><div class="card"><h2>ความมั่งคั่งแยกตามกลุ่ม</h2><div class="mut">' + mName(ks[0]) + ' ถึง ' + mName(ks[ks.length - 1]) + ' · ' + ks.length + ' เดือนที่มีข้อมูล' + (N > ks.length ? ' (บางเดือนไม่มีข้อมูล)' : '') + '</div>' + s + '<div class="legend">' + HIST_BUCKETS.map(b => '<span><i style="background:' + b[2] + '"></i>' + b[1] + '</span>').join('') + '</div></div>' +
    '<div class="g3">' + stat('โตขึ้น', sgn(gain), gain >= 0 ? 'good' : 'warn') + stat('คิดเป็น', (pct >= 0 ? '+' : '') + pct.toFixed(0) + '%') + stat('เฉลี่ย/เดือน', sgn(gain / Math.max(1, months))) + '</div>' +
    (best ? '<div class="mut">เดือนที่โตมากสุด ' + mName(best.k) + ' ' + sgn(best.d) + ' · ลดลงมากสุด ' + (worst.d < 0 ? mName(worst.k) + ' ' + sgn(worst.d) : 'ไม่มี') + ' · เป็นยอดรวมเงินทุกกลุ่ม ไม่แยกว่ามาจากเงินที่ออมเพิ่มหรือผลตอบแทนตลาด</div>' : '') +
    '<div class="card"><h2>ความคืบหน้าแต่ละเป้า</h2><div class="mut">เป้ารวม ' + money(goalSum) + ' ตอนนี้ ' + money(last.nw) + ' (' + (last.nw / goalSum * 100).toFixed(1) + '%) ข้อมูลล่าสุด ' + mName(ks[ks.length - 1]) + '</div>' + prog + '</div>' +
    '<div class="card"><h2>แผนเกษียณ อายุ ' + HIST_RET.retireAge + ' ให้ถึง ' + money(HIST_RET.goal) + '</h2><div class="mut">ผลตอบแทนสมมติ ' + HIST_RET.rate + '% ต่อปี อีก ' + yrs + ' ปี เริ่มจาก ' + money(last.nw) + ' (รวมทุกกลุ่ม)</div><div class="g3" style="grid-template-columns:1fr 1fr">' + stat('ต้องออมต่อเดือน', money(need), 'warn') + stat('ออมอยู่ตามแผน', money(HIST_RET.monthly)) + '</div><div class="mut">ถ้าออมเดือนละ ' + money(HIST_RET.monthly) + ' จะได้ราว ' + money(proj) + ' ' + (proj >= HIST_RET.goal ? '(ถึงเป้า)' : '(ขาดอีก ' + money(HIST_RET.goal - proj) + ' ต้องเพิ่มออมเดือนละ ' + money(Math.max(0, need - HIST_RET.monthly)) + ')') + ' · สมมติฐานคงที่ ไม่ใช่การรับประกัน ตัวเลขนี้คิดเป็นรายเดือนทบต้น อาจต่างจากตารางรายปีในชีตของคุณเล็กน้อย</div></div>' +
    planHtml() + '<div class="row"><button data-hist="clear">ลบประวัติที่นำเข้า</button></div><div class="mut" id="histMsg" role="status"></div>';
}

// ---------- รายงานรายตัวย้อนหลัง (HISTH จาก hist_h.js)
let holdSel = 'ALL', holdMode = 'pl';
const hMon = k => MTH[Number(k.slice(5)) - 1];
function holdStats(h, k, i){
  const cur = h.m[k], prev = i > 0 ? h.m[HISTH_MONTHS[i - 1]] : null; if (!cur) return null;
  const pl = cur[1] === null ? null : cur[0] - cur[1], plp = cur[1] ? pl / cur[1] * 100 : null;
  let mom = null; if (prev && prev[0] > 0){ mom = cur[1] !== null && prev[1] !== null ? (cur[0] - prev[0] - (cur[1] - prev[1])) / prev[0] * 100 : (cur[0] - prev[0]) / prev[0] * 100; }
  return {v:cur[0], c:cur[1], pl, plp, mom};
}
function holdLine(title, pts, W, HT){
  // pts: [{k, v, c}] ; วาดเส้นมูลค่า (ทึบ) และต้นทุน (ประ)
  const L = 46, R = 12, T = 18, B = 28, vals = pts.flatMap(p => [p.v, p.c]).filter(x => x !== null && x !== undefined), mx = Math.max(...vals, 1), mn = Math.min(...vals, 0), step = niceStep(mx - mn), ymax = Math.ceil(mx * 1.05 / step) * step, ymin = Math.floor(mn / step) * step, n = HISTH_MONTHS.length;
  const X = k => L + (HISTH_MONTHS.indexOf(k) + 0.5) / n * (W - L - R), Y = v => T + (1 - (v - ymin) / (ymax - ymin || 1)) * (HT - T - B);
  let s = SVGO(W,HT) + esc(title) + '">' + axis(W,HT,L,R,T,B,ymin,ymax,step);
  HISTH_MONTHS.forEach(k => s += '<text class="t" x="' + X(k).toFixed(1) + '" y="' + (HT - 8) + '" text-anchor="middle">' + hMon(k) + '</text>');
  const line = (f, col, dash) => { const q = pts.filter(p => f(p) !== null && f(p) !== undefined); if (!q.length) return ''; return '<polyline points="' + q.map(p => X(p.k).toFixed(1) + ',' + Y(f(p)).toFixed(1)).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="2.6"' + (dash ? ' stroke-dasharray="6 4"' : '') + '/>' + q.map(p => '<circle cx="' + X(p.k).toFixed(1) + '" cy="' + Y(f(p)).toFixed(1) + '" r="3.5" fill="' + col + '"/>').join(''); };
  s += line(p => p.c, '#8FA8FF', true) + line(p => p.v, '#35E0B5', false);
  const lp = pts[pts.length - 1]; s += '<text class="tg" x="' + (X(lp.k) - 4).toFixed(1) + '" y="' + (Y(lp.v) - 9).toFixed(1) + '" text-anchor="end">' + short(lp.v) + '</text>';
  return s + '</svg><div class="legend"><span><i style="background:#35E0B5"></i>มูลค่า</span><span><i style="background:#8FA8FF"></i>ต้นทุน</span></div>';
}
function repHold0(){
  if (!HISTH.length) return '<div class="card"><h2>รายตัวย้อนหลัง</h2><div class="mut">ยังไม่มีข้อมูลรายตัวย้อนหลัง</div></div>';
  const names = HISTH.map(h => h.n), lastK = HISTH_MONTHS[HISTH_MONTHS.length - 1];
  if (holdSel !== 'ALL' && !names.includes(holdSel)) holdSel = 'ALL';
  const sorted = HISTH.slice().sort((a,b) => ((b.m[lastK] || [0])[0]) - ((a.m[lastK] || [0])[0]));
  const opts = '<option value="ALL"' + (holdSel === 'ALL' ? ' selected' : '') + '>ทั้งพอร์ต (เฉพาะตัวที่มีต้นทุน)</option>' + sorted.map(h => '<option value="' + esc(h.n) + '"' + (h.n === holdSel ? ' selected' : '') + '>' + esc(h.n) + '</option>').join('');
  let pts, ttl;
  if (holdSel === 'ALL'){ ttl = 'ทั้งพอร์ต'; pts = HISTH_MONTHS.map((k,i) => { let v = 0, c = 0, any = false; HISTH.forEach(h => { const m = h.m[k]; if (m && m[1] !== null){ v += m[0]; c += m[1]; any = true; } }); return any ? {k, v, c} : null; }).filter(Boolean); }
  else { const h = HISTH.find(x => x.n === holdSel); ttl = h.n; pts = HISTH_MONTHS.filter(k => h.m[k]).map(k => ({k, v:h.m[k][0], c:h.m[k][1]})); }
  const first = pts[0], last = pts[pts.length - 1], hasC = last.c !== null && last.c !== undefined, pl = hasC ? last.v - last.c : null, plp = hasC && last.c ? pl / last.c * 100 : null;
  const chart = pts.length > 1 ? holdLine(ttl + ' มูลค่าเทียบต้นทุนรายเดือน', pts, 480, 280) : '<div class="mut">ตัวนี้มีข้อมูลเดือนเดียว (' + hMon(pts[0].k) + ') จึงยังทำกราฟไม่ได้</div>';
  const chips = '<div class="g3">' + stat('มูลค่าล่าสุด', money(last.v)) + stat('ต้นทุน', hasC ? money(last.c) : '–') + stat('กำไร/ขาดทุน', hasC ? (pl >= 0 ? '▲ ' : '▼ ') + sgn(pl) + (plp === null ? '' : ' (' + (plp >= 0 ? '+' : '−') + Math.abs(plp).toFixed(1) + '%)') : '–', pl === null ? '' : pl >= 0 ? 'good' : 'warn') + '</div>';
  const cell = (st) => { if (!st) return '<td style="color:var(--mut)">–</td>'; const x = holdMode === 'pl' ? st.plp : st.mom; if (x === null || x === undefined) return '<td style="color:var(--mut)">–</td>'; const t = Math.max(-1, Math.min(1, x / (holdMode === 'pl' ? 40 : 12))), bg = t >= 0 ? mixHex('#12202A', '#1F9A55', t) : mixHex('#12202A', '#B23A3A', -t); return '<td class="mono" style="background:' + bg + ';text-align:right">' + (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(Math.abs(x) >= 10 ? 0 : 1) + '</td>'; };
  const tb = '<div class="scroll"><table class="etft" style="min-width:560px;font-size:12px"><thead><tr><th style="text-align:left">ตัว</th>' + HISTH_MONTHS.map(k => '<th>' + hMon(k) + '</th>').join('') + '</tr></thead><tbody>' + sorted.map(h => '<tr><td class="sticky"><button class="lnk" data-hs="' + esc(h.n) + '" style="min-height:32px;text-align:left"><b>' + esc(h.n.slice(0, 16)) + '</b></button></td>' + HISTH_MONTHS.map((k,i) => cell(holdStats(h, k, i))).join('') + '</tr>').join('') + '</tbody></table></div>';
  const bad = HISTH.filter(h => HISTH_MONTHS.some(k => h.m[k] && h.m[k][1] === null && !(h.n.includes('Crypto') || h.n.startsWith('BTC') || h.n.startsWith('SCBS'))));
  return '<div class="card"><div class="ch"><h2>รายตัวย้อนหลัง</h2><select id="holdSel" aria-label="เลือกตัว" style="width:auto;max-width:60%">' + opts + '</select></div><div class="mut">ข้อมูลรายเดือนที่นำเข้า · ' + HISTH.length + ' รายการ</div>' + chart + chips + '</div>' +
    '<div class="card"><h2>ขึ้นหรือลงจริง รายเดือน</h2><div class="seg" role="group" aria-label="โหมดตาราง"><button data-hm="pl" aria-pressed="' + (holdMode === 'pl') + '">กำไร/ขาดทุนสะสม %</button><button data-hm="mom" aria-pressed="' + (holdMode === 'mom') + '">เปลี่ยนในเดือนนั้น %</button></div><div class="mut">' + (holdMode === 'pl' ? 'มูลค่าเทียบต้นทุนที่ลงไปจนถึงเดือนนั้น (เต็มสีที่ ±40%)' : 'ผลตอบแทนของเดือนนั้นหลังหักเงินที่ลงเพิ่ม (เต็มสีที่ ±12%) ตัวที่ไม่มีต้นทุนใช้การเปลี่ยนของมูลค่า') + ' · แตะชื่อเพื่อดูกราฟ</div>' + tb +
    '<div class="mut">Provident fund รวมส่วนที่นายจ้างสมทบ จึงดูเป็นกำไรสูง · ต้นทุน VOO เดือน มิ.ย. ในชีตดูผิดปกติ (732 จากเดิมราว 7,350) จึงไม่นำมาคิด · BTC ช่วงแรกและ SCBS&amp;P500A เดือน ม.ค. ไม่มีต้นทุนในชีต</div></div>';
}
