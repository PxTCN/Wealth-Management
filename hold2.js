// ---------- บันทึกสิ้นเดือนแบบชีต (ลงทุนไปเท่าไหร่ + หน่วย + NAV × ค่าเงิน) และรายละเอียดรายตัว
const MF = {open:false, date:'', key:'', fx:'', rows:{}, cash:'', biz:'', msg:''};
const MF_F = (n, d = 2) => n === null || n === undefined || isNaN(n) ? '–' : Number(n).toLocaleString('en-US', {minimumFractionDigits:d, maximumFractionDigits:d});
function mergeUserMonths(){
  if (typeof HISTU === 'undefined' || typeof HISTH === 'undefined') return;
  if (!mergeUserMonths.did){ HISTH.forEach(h => { const u = (HISTU[h.n] || {}).u || {}; Object.keys(u).forEach(k => { if (h.m[k]) h.m[k][2] = u[k]; }); }); mergeUserMonths.did = 1; }
  const hm = (typeof S !== 'undefined' && S.hm) || {};
  Object.keys(hm).sort().forEach(k => { const e = hm[k]; if (!HISTH_MONTHS.includes(k)){ HISTH_MONTHS.push(k); HISTH_MONTHS.sort(); } HIST_FX[k] = e.fx; HISTH.forEach(h => { const it = e.items && e.items[h.n]; if (it) h.m[k] = [it.val, it.cost, it.units === null || it.units === undefined ? undefined : it.units]; }); });
}
const mfLastK = h => { for (let i = HISTH_MONTHS.length - 1; i >= 0; i--) if (h.m[HISTH_MONTHS[i]]) return HISTH_MONTHS[i]; return null; };
const mfHasUnits = h => { const k = mfLastK(h); return !!(k && h.m[k][2]); };
const mfUsd = n => !!(HISTU[n] && HISTU[n].usd);
function mfDefaults(){
  const t = today(), d = Number(t.slice(8)), y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7)), pm = d <= 11 ? (m === 1 ? [y - 1, 12] : [y, m - 1]) : [y, m];
  MF.date = t; MF.key = pm[0] + '-' + String(pm[1]).padStart(2, '0'); const lk = HISTH_MONTHS[HISTH_MONTHS.length - 1]; MF.fx = String(HIST_FX[lk] || '');
  MF.rows = {}; HISTH.forEach(h => { const k = mfLastK(h), c = k ? h.m[k][1] : null; MF.rows[h.n] = {cost:c === null || c === undefined ? '' : String(c), units:k && h.m[k][2] ? String(h.m[k][2]) : '', nav:'', val:''}; });
  const ks = Object.keys(S.snaps || {}).filter(k => S.snaps[k].b).sort(), ls = ks.length ? S.snaps[ks[ks.length - 1]] : null; MF.cash = ls ? String(ls.b.cash) : ''; MF.biz = ls ? String(ls.b.biz) : ''; MF.msg = '';
}
function mfCalc(h){
  const r = MF.rows[h.n], fx = num(MF.fx), k = mfLastK(h), lv = k ? h.m[k][0] : 0;
  if (mfHasUnits(h)){ const u = num(r.units), nav = num(r.nav); if (r.nav === '' || !u) return {val:lv, carried:true}; return {val:u * nav * (mfUsd(h.n) ? (fx || 1) : 1), carried:false}; }
  if (r.val === '') return {val:lv, carried:true}; return {val:num(r.val), carried:false};
}
function mfHtml(){
  if (!MF.open) return '<div class="card"><div class="ch"><h2>บันทึกสิ้นเดือน</h2><button class="pri" data-mf="open">＋ บันทึกเดือนใหม่</button></div><div class="mut">กรอกแบบเดิมในชีต: ลงทุนไปเท่าไหร่ + จำนวนหน่วย + NAV (หุ้นสหรัฐกรอกราคาเป็นดอลลาร์ แอปคูณค่าเงินให้) แล้วแอปคำนวณมูลค่า กำไร/ขาดทุน และเทียบเดือนก่อนให้' + (MF.msg ? '<br><b>' + esc(MF.msg) + '</b>' : '') + '</div></div>';
  const sorted = HISTH.slice().sort((a,b) => { const ka = mfLastK(a), kb = mfLastK(b); return (kb ? b.m[kb][0] : 0) - (ka ? a.m[ka][0] : 0); });
  const rows = sorted.map(h => { const r = MF.rows[h.n], u = mfHasUnits(h), usd = mfUsd(h.n), k = mfLastK(h), lm = k ? h.m[k] : null, ln = lm && lm[2] ? lm[0] / lm[2] / (usd ? (HIST_FX[k] || 1) : 1) : null, nm = esc(h.n);
    const inp = (f, lab, ph) => '<label style="font-size:12px">' + lab + '<input type="number" step="any" inputmode="decimal" data-mfn="' + nm + '" data-mff="' + f + '" value="' + esc(r[f]) + '" placeholder="' + esc(ph || '') + '"></label>';
    return '<div class="rec"><div class="row" style="justify-content:space-between"><b>' + nm + '</b><span class="mut">' + (usd ? 'USD · ' : '') + 'เดือนก่อน ' + (lm ? money(lm[0]) : '–') + '</span></div><div class="grid" style="grid-template-columns:1fr 1fr 1fr;gap:6px">' + inp('cost', 'ลงทุนไปรวม (฿)') + (u ? inp('units', 'หน่วย') + inp('nav', 'NAV' + (usd ? ' ($)' : ' (฿)'), ln ? ln.toFixed(usd ? 2 : 4) : '') : inp('val', 'มูลค่า (฿)', lm ? String(Math.round(lm[0])) : '')) + '</div><div class="mut" data-mfv="' + nm + '"></div></div>'; }).join('');
  return '<div class="card"><div class="ch"><h2>บันทึกสิ้นเดือน</h2><button class="lnk" data-mf="close">ปิด</button></div><div class="grid"><label>วันที่บันทึก<input type="date" data-mfg="date" value="' + esc(MF.date) + '"></label><label>เป็นของเดือน<input type="month" data-mfg="key" value="' + esc(MF.key) + '"></label><label>ค่าเงิน USD→THB<input type="number" step="any" inputmode="decimal" data-mfg="fx" value="' + esc(MF.fx) + '"></label></div><div class="mut">ธรรมเนียมในชีตคุณ: บันทึกวันที่ 1–11 ถือเป็นยอดสิ้นเดือนก่อนหน้า แอปเลือกเดือนให้ตามนี้ แก้ได้ ช่องที่ไม่กรอก NAV จะใช้มูลค่าเดือนก่อนต่อไป</div>' + rows +
    '<div class="grid"><label>เงินสำรอง (เงินสด) ฿<input type="number" step="any" inputmode="decimal" data-mfg="cash" value="' + esc(MF.cash) + '"></label><label>เงินสดธุรกิจ ฿<input type="number" step="any" inputmode="decimal" data-mfg="biz" value="' + esc(MF.biz) + '"></label></div><div class="mut" id="mfTot"></div><div class="row"><button class="pri" data-mf="save">บันทึกเดือนนี้</button><button data-mf="close">ยกเลิก</button></div><div class="mut" id="mfMsg" role="status">' + esc(MF.msg) + '</div></div>';
}
function mfLive(){
  let tot = 0; HISTH.forEach(h => { const c = mfCalc(h); tot += c.val; const el = document.querySelector('[data-mfv="' + (window.CSS && CSS.escape ? CSS.escape(h.n) : h.n) + '"]'); if (el){ const r = MF.rows[h.n], cost = r.cost === '' ? null : num(r.cost); el.textContent = 'มูลค่า ' + money(c.val) + (c.carried ? ' (ใช้ยอดเดือนก่อน)' : '') + (cost ? ' · ' + (c.val - cost >= 0 ? '+' : '−') + money(Math.abs(c.val - cost)) + ' (' + ((c.val - cost) / cost * 100).toFixed(1) + '%)' : ''); } });
  const t = document.getElementById('mfTot'); if (t) t.textContent = 'รวมลงทุน ' + money(tot) + ' + เงินสำรอง ' + money(num(MF.cash)) + ' + ธุรกิจ ' + money(num(MF.biz)) + ' = ' + money(tot + num(MF.cash) + num(MF.biz));
}
function mfSave(){
  if (!ready) return; const fx = num(MF.fx), key = MF.key;
  if (!/^\d{4}-\d{2}$/.test(key)){ MF.msg = 'เลือกเดือนก่อน'; return renderAll(); }
  if (HISTH.some(h => mfUsd(h.n) && mfHasUnits(h) && MF.rows[h.n].nav !== '') && !fx){ MF.msg = 'กรอกค่าเงินก่อน (มีตัว USD)'; return renderAll(); }
  const items = {}, g = {long:0, low:0, foreign:0};
  HISTH.forEach(h => { const c = mfCalc(h), r = MF.rows[h.n], k = mfLastK(h), lc = k ? h.m[k][1] : null, units = mfHasUnits(h) && !c.carried ? num(r.units) : (k && h.m[k][2] ? h.m[k][2] : null); items[h.n] = {val:Math.round(c.val * 100) / 100, cost:r.cost === '' ? lc : num(r.cost), units, nav:r.nav === '' ? null : num(r.nav), carried:c.carried}; g[h.g] = (g[h.g] || 0) + items[h.n].val; });
  S.hm = S.hm || {}; S.hm[key] = {date:MF.date, fx, items, cash:num(MF.cash), biz:num(MF.biz)};
  const sn = histSnap([key, MF.date, g.long, g.low, g.foreign, num(MF.cash), num(MF.biz)]); sn.imp = false; S.snaps = S.snaps || {}; S.snaps[key] = sn;
  mergeUserMonths(); flush(); MF.open = false; MF.msg = 'บันทึกเดือน ' + hMon(key) + ' แล้ว รวม ' + money(sn.nw); renderAll();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mf]'); if (!b) return; const a = b.dataset.mf; if (a === 'open'){ mfDefaults(); MF.open = true; renderAll(); setTimeout(mfLive, 0); } else if (a === 'close'){ MF.open = false; MF.msg = ''; renderAll(); } else if (a === 'save'){ setTimeout(mfSave, 0); } });
document.addEventListener('input', e => { const t = e.target; if (!t.dataset) return; if (t.dataset.mfn !== undefined){ const r = MF.rows[t.dataset.mfn]; if (r) r[t.dataset.mff] = t.value; mfLive(); } else if (t.dataset.mfg !== undefined){ MF[t.dataset.mfg] = t.value; mfLive(); } });

function holdDetail(){
  if (typeof holdSel === 'undefined') return '';
  let s = '';
  if (holdSel === 'ALL'){
    const ks = HISTH_MONTHS.filter(k => HIST_FX[k]);
    s += '<div class="card"><h2>ค่าเงิน USD→THB รายเดือน</h2><div class="scroll"><table class="etft" style="min-width:0;font-size:12px"><thead><tr>' + ks.map(k => '<th>' + hMon(k) + '</th>').join('') + '</tr></thead><tbody><tr>' + ks.map(k => '<td class="mono">' + MF_F(HIST_FX[k]) + '</td>').join('') + '</tr></tbody></table></div><div class="mut">เลือกตัวจากรายการด้านบนเพื่อดูหน่วย NAV ต้นทุนเฉลี่ย และเทียบเดือนก่อนของตัวนั้น</div></div>';
    return s;
  }
  const h = HISTH.find(x => x.n === holdSel); if (!h) return '';
  const u = HISTU[h.n] || {}, usd = !!u.usd, ks = HISTH_MONTHS.filter(k => h.m[k]);
  const body = ks.map((k, i) => { const m = h.m[k], pv = i > 0 ? h.m[ks[i - 1]] : null, fx = HIST_FX[k], un = m[2], nav = un ? m[0] / un / (usd ? (fx || 1) : 1) : null, avg = un && m[1] ? m[1] / un : null, pl = m[1] === null || m[1] === undefined ? null : m[0] - m[1], mom = pv && pv[0] > 0 ? (m[0] - pv[0]) / pv[0] * 100 : null;
    return '<tr><td>' + hMon(k) + '</td><td class="mono">' + (m[1] === null || m[1] === undefined ? '–' : MF_F(m[1])) + '</td><td class="mono">' + (un ? MF_F(un, 4) : '–') + '</td><td class="mono">' + (avg ? MF_F(avg, 4) : '–') + '</td><td class="mono">' + (nav ? (usd ? '$' : '') + MF_F(nav, usd ? 2 : 4) : '–') + '</td><td class="mono">' + (usd && fx ? MF_F(fx) : '–') + '</td><td class="mono"><b>' + MF_F(m[0]) + '</b></td><td class="mono" style="color:' + (pl === null ? 'inherit' : pl >= 0 ? 'var(--acc)' : 'var(--warn)') + '">' + (pl === null ? '–' : (pl >= 0 ? '+' : '−') + MF_F(Math.abs(pl))) + '</td><td class="mono" style="color:' + (mom === null ? 'inherit' : mom >= 0 ? 'var(--acc)' : 'var(--warn)') + '">' + (mom === null ? '–' : (mom >= 0 ? '+' : '−') + Math.abs(mom).toFixed(2) + '%') + '</td></tr>'; }).join('');
  return '<div class="card"><div class="ch"><h2>' + esc(h.n) + ' รายเดือนแบบชีต</h2>' + (u.d ? '<span class="chip good">จ่ายปันผล</span>' : '') + '</div><div class="scroll"><table class="etft" style="min-width:640px;font-size:12px"><thead><tr><th style="text-align:left">เดือน</th><th>ต้นทุนรวม</th><th>หน่วย</th><th>ต้นทุนเฉลี่ย/หน่วย</th><th>NAV' + (usd ? ' ($)' : '') + '</th><th>ค่าเงิน</th><th>มูลค่า</th><th>กำไร/ขาดทุน</th><th>เทียบเดือนก่อน</th></tr></thead><tbody>' + body + '</tbody></table></div><div class="mut">' + (usd ? 'ตัวนี้ราคาเป็นดอลลาร์ มูลค่า = หน่วย × ราคา × ค่าเงิน' : 'มูลค่า = หน่วย × NAV') + (un_any(ks, h) ? '' : ' · ตัวนี้ชีตไม่ได้เก็บหน่วย') + ' · NAV คำนวณย้อนจากมูลค่าและหน่วยในชีต · เทียบเดือนก่อน = มูลค่าเปลี่ยน % เหมือนคอลัมน์ Month vs Pre (รวมเงินที่ลงเพิ่ม)</div></div>';
}
const un_any = (ks, h) => ks.some(k => h.m[k][2]);
function repHold(){ mergeUserMonths(); return mfHtml() + repHold0() + holdDetail(); }
