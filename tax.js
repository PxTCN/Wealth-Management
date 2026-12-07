// ---------- รายงานภาษี/ลดหย่อน (ภ.ง.ด.90 แบบประมาณการ ไม่ใช่คำแนะนำภาษี)
const TAX_BR = [[150000,0],[300000,.05],[500000,.10],[750000,.15],[1000000,.20],[2000000,.25],[5000000,.30],[Infinity,.35]];
let taxBase = 'est';
function taxOf(n){ let t = 0, lo = 0; for (const [hi,r] of TAX_BR){ if (n > lo) t += (Math.min(n, hi) - lo) * r; lo = hi; } return t; }
function taxBands(n){ const o = []; let lo = 0; for (const [hi,r] of TAX_BR){ const amt = Math.max(0, Math.min(n, hi) - lo); if (amt > 0) o.push({lo, hi, r, amt, tax: amt * r}); lo = hi; } return o; }
function taxScan(y){
  let inc = 0; const months = new Set(), auto = {pvd:0, rmf:0, esg:0};
  Object.keys(TX).filter(k => k.startsWith(y + '-')).forEach(k => (TX[k] || []).forEach(t => {
    if (t.demo) return;
    if (t.type === 'income'){ inc += t.amt; months.add(k); }
    else if (t.type === 'invest' && !S.insts.some(x => x.id === t.inst)){ const nm = String(t.cat || ''); if (/rmf/i.test(nm)) auto.rmf += t.amt; else if (/esg/i.test(nm)) auto.esg += t.amt; else if (/provident|pvd|สำรองเลี้ยง/i.test(nm)) auto.pvd += t.amt; }
  }));
  return {inc, n: months.size, auto};
}
function taxKind(n){ return /esg/i.test(n) ? 'esg' : /rmf/i.test(n) ? 'rmf' : /ssf/i.test(n) ? 'ssf' : /provident|pvd|สำรองเลี้ยง/i.test(n) ? 'pvd' : null; }
function taxHold(y){
  if (typeof mergeUserMonths === 'function') mergeUserMonths();
  const ov = (S.tax && S.tax.hold) || {}, out = [], seen = new Set(), norm = s => String(s || '').trim().toLowerCase();
  const txSum = id => Object.keys(TX).filter(k => k.startsWith(y + '-')).reduce((s,k) => s + (TX[k] || []).filter(t => !t.demo && t.type === 'invest' && t.inst === id).reduce((q,t) => q + t.amt, 0), 0);
  const hist = n => { if (y !== 2026 || typeof HISTH === 'undefined') return 0; const h = HISTH.find(x => norm(x.n) === norm(n)); if (!h) return 0; const c = HISTH_MONTHS.map(k => h.m[k] && h.m[k][1]).filter(v => v !== null && v !== undefined); return c.length > 1 ? Math.max(0, c[c.length - 1] - c[0]) : 0; };
  const add = (name, k, val, cost, tx, src) => { if (!k || seen.has(norm(name))) return; seen.add(norm(name)); const hs = hist(name), auto = k === 'pvd' ? tx : tx > 0 ? tx : hs, has = ov[name] !== undefined, use = k === 'ssf' ? 0 : has ? num(ov[name]) : auto; out.push({name, k, val, cost, tx, hs, use, has, src}); };
  S.insts.forEach(i => add(i.name || '', taxKind(i.name || ''), num(i.value), num(i.cost), txSum(i.id), 'พอร์ต'));
  if (typeof HISTH !== 'undefined') HISTH.forEach(h => { const ks = HISTH_MONTHS.filter(k => h.m[k]), l = h.m[ks[ks.length - 1]]; add(h.n, taxKind(h.n), l[0], l[1] || 0, 0, 'ชีต'); });
  return out;
}
function taxCalc(inc, d){
  const exp = Math.min(inc * 0.5, 100000), pv = Math.min(d.pvd, inc * 0.15, 500000), rm = Math.min(d.rmf, inc * 0.3, 500000), ret = Math.min(pv + rm, 500000), esg = Math.min(d.esg, inc * 0.3, 300000);
  const steps = [['ค่าใช้จ่าย 50%', exp, 'a'], ['ส่วนตัว', 60000, 'a'], ['ประกันสังคม', d.ss, 'a'], ['ครอบครัว', d.fam, 'a'], ['เบี้ยประกัน', Math.min(d.ins, 100000), 'a'], ['เกษียณ PVD/RMF', ret, 'i'], ['ThaiESG/ESGX', esg, 'i'], ['อื่นๆ', d.other, 'a']];
  let rem = inc; const rows = steps.map(([l,v,k]) => { const take = Math.min(v, rem); const r = {l, v:take, from:rem, to:rem - take, k}; rem -= take; return r; });
  return {inc, rows, net: rem, tax: taxOf(rem), ret, esg, capEsg: Math.min(inc * 0.3, 300000), capRet: Math.min(inc * 0.3, 500000)};
}
function taxWater(c){
  const rows = [{l:'รายได้', v:c.inc, from:c.inc, to:0, k:'n'}].concat(c.rows.filter(r => r.v > 0), [{l:'เงินได้สุทธิ', v:c.net, from:c.net, to:0, k:'t'}]);
  const W = 480, RH = 30, T = 6, pL = 112, pR = W - 92, X = v => pL + v / (c.inc || 1) * (pR - pL), HT = T + rows.length * RH + 6, col = {n:'#6b7c88', a:'#8FA8FF', i:'#35E0B5', t:'#F2D15C'};
  let s = SVGO(W,HT) + 'จากรายได้ถึงเงินได้สุทธิหลังลดหย่อนแต่ละรายการ">';
  rows.forEach((r,i) => { const y = T + i * RH, x1 = X(r.to), x2 = X(r.from), lab = (r.k === 'n' || r.k === 't' ? '' : '−') + money(r.v);
    s += '<text x="4" y="' + (y + RH / 2 + 4) + '" style="fill:#fff;font-size:12px">' + esc(r.l) + '</text><rect x="' + x1.toFixed(1) + '" y="' + (y + 5) + '" width="' + Math.max(2, x2 - x1).toFixed(1) + '" height="' + (RH - 10) + '" rx="3" fill="' + col[r.k] + '"/><text x="' + (W - 4) + '" y="' + (y + RH / 2 + 4) + '" text-anchor="end" style="font-size:12px;font-weight:600;fill:' + (r.k === 't' ? '#F2D15C' : '#fff') + '">' + lab + '</text>'; });
  return s + '</svg><div class="legend"><span><i style="background:#8FA8FF"></i>ลดหย่อนทั่วไป</span><span><i style="background:#35E0B5"></i>จากการออม/ลงทุน</span><span><i style="background:#F2D15C"></i>ฐานที่เสียภาษี</span></div>';
}
function repTax(y){
  y = y || Number(today().slice(0,4)); S.tax = S.tax || {};
  const T = S.tax, sc = taxScan(y), manual = num(T.income), est = sc.n > 0 && sc.n < 12 ? sc.inc / sc.n * 12 : sc.inc, inc = manual > 0 ? manual : taxBase === 'est' ? est : sc.inc;
  const hl = taxHold(y), hs = k => hl.filter(h => h.k === k).reduce((s,h) => s + h.use, 0);
  const d = {ss:num(T.ss), fam:num(T.fam), ins:num(T.ins), pvd:num(T.pvd) + sc.auto.pvd + hs('pvd'), rmf:num(T.rmf) + sc.auto.rmf + hs('rmf'), esg:num(T.esg) + sc.auto.esg + hs('esg'), other:num(T.other)};
  const c = taxCalc(inc, d), base = taxCalc(inc, {...d, pvd:0, rmf:0, esg:0}), saved = base.tax - c.tax, bands = taxBands(c.net), mr = bands.length ? bands[bands.length - 1].r : 0;
  const roomE = Math.max(0, c.capEsg - c.esg), roomR = Math.max(0, c.capRet - c.ret), sv = r => c.tax - taxOf(Math.max(0, c.net - r));
  const fld = (k, label, hint) => '<label>' + label + '<input data-tx="' + k + '" type="number" min="0" inputmode="numeric" value="' + (num(T[k]) || '') + '" placeholder="0"></label>' + (hint ? '<div class="mut" style="margin:-6px 0 6px">' + hint + '</div>' : '');
  const TAG = {esg:'ThaiESG/ESGX', rmf:'RMF', ssf:'SSF', pvd:'PVD'};
  const hcard = '<div class="card"><h2>ตัวที่คุณถือและมีสิทธิลดหย่อน</h2>' + (hl.length ? hl.map(h => {
    const srcTxt = h.k === 'ssf' ? 'ไม่นับ เพราะยังไม่แน่ใจสิทธิ' : h.has ? 'ที่คุณใส่เอง' : h.tx > 0 ? 'จากรายการลงทุนที่จดไว้' : h.k === 'pvd' ? 'ยังไม่ได้ใส่ ใส่ส่วนที่คุณสมทบจากสลิปเงินเดือน' : h.hs > 0 ? 'ประมาณจากต้นทุนที่เพิ่มในชีต (ก.พ.–ต.ค.)' : 'ยังไม่พบยอดลงทุนปีนี้';
    return '<div class="rec"><div class="row" style="justify-content:space-between"><b>' + esc(h.name) + '</b><span class="chip">' + TAG[h.k] + '</span></div><div class="mut">มูลค่า ' + money(h.val) + ' · ต้นทุน ' + money(h.cost) + (h.src === 'ชีต' ? ' · มาจากชีต ไม่อยู่ในพอร์ตตอนนี้' : '') + '</div>' +
      '<div class="row" style="justify-content:space-between"><span>ใช้คำนวณปีนี้</span><b class="good">' + money(h.use) + '</b></div><div class="mut">' + srcTxt + (h.k === 'pvd' && h.hs > 0 && !h.has ? ' · ต้นทุนในชีตเพิ่ม ' + money(h.hs) + ' แต่อาจรวมส่วนนายจ้าง' : '') + '</div>' +
      (h.k === 'ssf' ? '' : '<label>แก้ยอดที่ลงปีนี้ (ว่าง = ใช้ค่าอัตโนมัติ)<input data-th="' + esc(h.name) + '" type="number" min="0" inputmode="numeric" value="' + (h.has ? Math.round(h.use) : '') + '" placeholder="' + Math.round(h.use) + '"></label>') + '</div>'; }).join('') : '<div class="mut">ยังไม่พบตัวที่ชื่อบอกว่าลดหย่อนได้ (ESG, RMF, SSF, Provident)</div>') +
    '<div class="mut">ตรวจจากชื่อตัวเท่านั้น กองทุนที่ชื่อไม่บอก ให้ดูหนังสือชี้ชวนว่าเป็นกองลดหย่อนไหม แล้วกรอกในช่องด้านล่าง ThaiESG ต้องถือครบ 5 ปีนับวันชนวัน ถ้าขายก่อนต้องคืนสิทธิ</div></div>';
  if (inc <= 0 && !manual) return '<div class="card"><h2>ภาษีและลดหย่อน ปี ' + (y + 543) + '</h2><div class="mut">ยังไม่มีรายการรายได้ในปีนี้ จดรายรับที่หน้า "รายการ" หรือใส่รายได้ทั้งปีเองด้านล่าง</div><label>รายได้ทั้งปี (บาท)<input data-tx="income" type="number" min="0" inputmode="numeric" placeholder="0"></label></div>' + taxRefundHtml();
  return '<div class="card"><h2>ภาษีและลดหย่อน ปี ' + (y + 543) + '</h2><div class="g3">' + stat('รายได้ที่จดแล้ว', money(sc.inc)) + stat('ใช้คำนวณ', money(inc)) + stat('จดไว้', sc.n + ' เดือน') + '</div>' +
    (manual > 0 ? '<div class="mut">ใช้รายได้ทั้งปีที่คุณใส่เอง (ล้างช่องเพื่อกลับไปใช้ที่จดไว้)</div>' : '<div class="seg" role="group" aria-label="ฐานรายได้" style="margin-top:8px"><button data-tb="est" aria-pressed="' + (taxBase === 'est') + '">ประมาณทั้งปี (เฉลี่ย × 12)</button><button data-tb="ytd" aria-pressed="' + (taxBase === 'ytd') + '">เฉพาะที่จดแล้ว</button></div>') +
    '<div class="mut">สมมติว่ารายได้เป็นเงินเดือน ไม่นับรายการตัวอย่าง</div></div>' +
    '<div class="card"><h2>ลดหย่อนได้เท่าไหร่</h2>' + taxWater(c) + '</div>' +
    '<div class="card"><h2>สรุปภาษี</h2><div class="g3">' + stat('เงินได้สุทธิ', money(c.net)) + stat('ภาษีที่ต้องจ่าย (ประมาณ)', money(c.tax), 'warn') + stat('ประหยัดจากออม/ลงทุน', money(saved), saved > 0 ? 'good' : '') + '</div>' +
    '<div class="mut">ภาษีเฉลี่ย ' + (inc ? (c.tax / inc * 100).toFixed(1) : 0) + '% ของรายได้ · ขั้นสูงสุดที่ตก ' + Math.round(mr * 100) + '% · ถ้าไม่ได้ออม/ลงทุนลดหย่อนเลยจะจ่าย ' + money(base.tax) + '</div>' +
    '<div class="scroll"><table style="min-width:360px"><tr><th>ช่วงเงินได้สุทธิ</th><th>เงินในช่วง</th><th>อัตรา</th><th>ภาษี</th></tr>' + (bands.length ? bands.map(b => '<tr><td>' + short(b.lo) + '–' + (isFinite(b.hi) ? short(b.hi) : 'ขึ้นไป') + '</td><td>' + money(b.amt) + '</td><td>' + Math.round(b.r * 100) + '%</td><td>' + money(b.tax) + '</td></tr>').join('') : '<tr><td colspan="4" class="mut">เงินได้สุทธิไม่เกิน 150,000 ได้รับยกเว้น</td></tr>') + '</table></div></div>' +
    '<div class="card"><h2>สิทธิที่ยังใช้ได้</h2>' +
    '<div class="item"><span>ThaiESG / ThaiESGX<div class="mut">ใช้ไป ' + money(c.esg) + ' จากเพดาน ' + money(c.capEsg) + ' (30% ของรายได้ ไม่เกิน 3 แสน)</div></span><b class="good">' + (roomE > 0 ? 'เหลือ ' + money(roomE) + ' · ประหยัดได้ ≈ ' + money(sv(roomE)) : 'เต็มแล้ว') + '</b></div>' +
    '<div class="item"><span>กองทุนเกษียณ (PVD + RMF)<div class="mut">ใช้ไป ' + money(c.ret) + ' จากเพดานประมาณ ' + money(c.capRet) + ' (รวมทุกอย่างในกลุ่มไม่เกิน 5 แสน)</div></span><b class="good">' + (roomR > 0 ? 'เหลือ ' + money(roomR) + ' · ประหยัดได้ ≈ ' + money(sv(roomR)) : 'เต็มแล้ว') + '</b></div>' +
    '<div class="mut">ตัวเลข "ประหยัดได้" คิดจากขั้นภาษีของคุณถ้าลดหย่อนเต็มเหลือ ไม่ได้แปลว่าควรซื้อเต็ม ThaiESG ต้องถือครบ 5 ปีนับวันชนวัน และการซื้อต้องเสร็จก่อนสิ้นปี (ปีก่อนปิดซื้อ 30 ธ.ค. ควรเช็ก cut-off ของ บลจ.)</div></div>' +
    hcard +
    '<div class="card"><h2>กรอกรายการลดหย่อนเพิ่มเติม (ที่ไม่อยู่ในพอร์ต)</h2><div>' +
    fld('income', 'รายได้ทั้งปี ถ้าไม่ได้จดครบ (ไม่บังคับ)') + fld('ss', 'ประกันสังคม (ที่จ่ายทั้งปี)') + fld('fam', 'ครอบครัว: คู่สมรส บุตร บิดามารดา') + fld('ins', 'เบี้ยประกันชีวิต/สุขภาพ (นับสูงสุด 100,000)') +
    fld('pvd', 'กองทุนสำรองเลี้ยงชีพ (PVD) ที่คุณสมทบ', 'ไม่นับส่วนที่นายจ้างสมทบ') + fld('rmf', 'RMF', '') + fld('esg', 'ThaiESG / ThaiESGX', '') + fld('other', 'ลดหย่อนอื่นๆ (ดอกเบี้ยบ้าน บริจาค ฯลฯ)') +
    '</div></div>' +
    '<div class="card"><h2>ข้อจำกัด</h2><div class="mut">เป็นการประมาณเพื่อวางแผน ไม่ใช่การยื่นภาษี และไม่ใช่คำแนะนำจากผู้เชี่ยวชาญด้านภาษี ไม่ครอบคลุม SSF ซึ่งแหล่งข่าวบอกไม่ตรงกันว่ายังลดหย่อนได้หรือไม่ (ใส่ในช่อง "อื่นๆ" ถ้าคุณยังใช้สิทธิได้) เพดาน PVD 15% ของรายได้เป็นกฎที่ผมเข้าใจ ควรเช็กกับฝ่ายบุคคล ตรวจตัวเลขกับ <a href="https://www.rd.go.th" target="_blank" rel="noopener noreferrer">กรมสรรพากร</a> ก่อนยื่นจริง</div></div>' + taxRefundHtml();
}
