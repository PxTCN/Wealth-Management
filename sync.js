// ---------- ซิงก์กับ Google Sheet ผ่าน Apps Script (ชีต = แหล่งข้อมูลหลัก)
const SYNC_KEY = 'finance-sync';
let SY = (() => { try { const r = JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; return r.enc ? {auto:r.auto} : r; } catch (e) { return {}; } })();
let syLast = '', syBusy = false;
const syMsg = t => { const m = document.getElementById('syMsg'); if (m) m.textContent = t; };
const sySave = async () => { try { if (window.LK_KEY){ const enc = await lkSeal(JSON.stringify({url:SY.url || '', token:SY.token || ''})); localStorage.setItem(SYNC_KEY, JSON.stringify({auto:!!SY.auto, enc})); } else localStorage.setItem(SYNC_KEY, JSON.stringify(SY)); } catch (e) {} };
async function syUnlocked(){ try { const r = JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; if (r.enc){ const c = JSON.parse(await lkOpen(r.enc)); SY.url = c.url; SY.token = c.token; SY.auto = !!r.auto; } } catch (e) {} const u = document.getElementById('syUrl'); if (u){ u.value = SY.url || ''; document.getElementById('syTok').value = SY.token || ''; document.getElementById('syAuto').checked = !!SY.auto; } syStartAuto(); }
let syAutoDone = false;
function syStartAuto(){ if (syAutoDone || !(SY.auto && SY.url)) return; syAutoDone = true; let k = 0; const w = setInterval(async () => { if (ready || ++k > 40){ clearInterval(w); if (ready) await syPull(); } }, 300); }
async function syCall(action, body){
  if (!SY.url || !SY.token) throw new Error('ใส่ลิงก์และรหัสก่อน');
  let url = SY.url.trim(); if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  if (/googleusercontent\.com\/macros\/echo/i.test(url)) throw new Error('ลิงก์นี้ถูกคัดลอกมาจากแถบที่อยู่เบราว์เซอร์ หลังเปิดลิงก์ในแท็บ ใช้ไม่ได้ ให้ใช้ลิงก์ Web app จากหน้า Deploy ที่ขึ้นต้น https://script.google.com/macros/s/ และลงท้าย /exec');
  const r = action === 'read' ? await fetch(url + (url.includes('?') ? '&' : '?') + 'action=read&token=' + encodeURIComponent(SY.token)) : await fetch(url, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({...body, action, token:SY.token})});
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { throw new Error('ได้หน้าเว็บกลับมาแทนข้อมูล ตรวจว่า ลิงก์ขึ้นต้น https://script.google.com และลงท้าย /exec · ตอน Deploy ตั้ง Who has access = Anyone · แล้วลอง Deploy ใหม่'); }
  if (!j.ok) throw new Error(j.error || 'ไม่สำเร็จ'); return j;
}
const SY_KEYS = ['salary','budget','payday','rounds','cash','emMonths','debt','years','monthly','infl'];
function syBuild(){
  if (typeof mergeUserMonths === 'function') mergeUserMonths();
  const T = {}, text = {};
  const set = [['key','value','note']]; SY_KEYS.forEach(k => set.push([k, S[k] === null || S[k] === undefined ? '' : S[k], '']));
  Object.keys(S.targets || {}).forEach(k => set.push(['target_' + k, S.targets[k], 'สัดส่วนเป้า %'])); Object.keys(S.returns || {}).forEach(k => set.push(['return_' + k, S.returns[k], 'ผลตอบแทนสมมติ %/ปี']));
  if (S.rm && Object.keys(S.rm).length) set.push(['rm', JSON.stringify(S.rm), 'ตัวเลขเป้าที่กรอกเอง']);
  T.Settings = set;
  T.Holdings = [['id','name','class','value','cost','buy','kind','units']].concat((S.insts || []).map(i => [i.id, i.name, i.cls, i.value, i.cost === null || i.cost === undefined ? '' : i.cost, i.buy ? 'TRUE' : 'FALSE', i.kind || '', i.units || '']));
  const tx = [['id','date','type','amount','category','note','holding_id','units','price','currency','fx','payment']]; Object.keys(TX).sort().forEach(m => (TX[m] || []).forEach(t => tx.push([t.id, t.date, t.type, t.amt, t.cat || '', t.note || '', t.inst || '', t.units || '', t.price || '', t.cur || '', t.fx || '', t.pay || '']))); T.Transactions = tx; text.Transactions = [2];
  const sn = [['month','date','nw','portfolio','cash_total','debt','long','low','foreign','cash','biz']]; Object.keys(S.snaps || {}).sort().forEach(k => { const s = S.snaps[k], b = s.b || {}; sn.push([k, s.date || '', s.nw, s.port, s.cash, s.debt || 0, b.long ?? '', b.low ?? '', b.foreign ?? '', b.cash ?? '', b.biz ?? '']); }); T.Snapshots = sn; text.Snapshots = [1, 2];
  const hh = [['month','holding','bucket','value','cost','units','nav_native','fx_usd_thb','dividend']];
  if (typeof HISTH !== 'undefined') HISTH.forEach(h => { const u = (typeof HISTU !== 'undefined' && HISTU[h.n]) || {}; HISTH_MONTHS.forEach(k => { const m = h.m[k]; if (!m) return; const fx = u.usd ? HIST_FX[k] || '' : '', un = m[2] || ''; hh.push([k, h.n, h.g, m[0], m[1] === null || m[1] === undefined ? '' : m[1], un, un ? +(m[0] / un / (fx || 1)).toFixed(4) : '', fx, u.d ? 'TRUE' : 'FALSE']); }); });
  T.HoldingHistory = hh; text.HoldingHistory = [1];
  const fxr = [['month','usd_thb']]; if (typeof HIST_FX !== 'undefined') Object.keys(HIST_FX).sort().forEach(k => fxr.push([k, HIST_FX[k]])); T.FX = fxr; text.FX = [1];
  T.Goals = [['id','name','amount','years','linked']].concat((S.goals || []).map(g => [g.id, g.name, g.amt, g.years, (g.links || []).join(';')]));
  return {tabs:T, text};
}
const syHash = () => { try { return JSON.stringify(syBuild().tabs); } catch (e) { return ''; } };
const syObjs = v => { if (!v || v.length < 2) return []; const h = v[0].map(String); return v.slice(1).filter(r => r.some(x => x !== '' && x !== null)).map(r => { const o = {}; h.forEach((k, i) => o[k] = r[i] === undefined ? '' : r[i]); return o; }); };
const syN = x => x === '' || x === null || x === undefined ? null : Number(x), syB = x => x === true || String(x).toUpperCase() === 'TRUE';
function syApply(tabs){
  let n = [];
  const st = syObjs(tabs.Settings); if (st.length){ st.forEach(r => { const k = String(r.key); if (k === 'rm'){ try { S.rm = JSON.parse(String(r.value)); } catch (e) {} } else if (SY_KEYS.includes(k)) S[k] = k === 'monthly' ? syN(r.value) : (syN(r.value) || 0); else if (k.startsWith('target_')) (S.targets = S.targets || {})[k.slice(7)] = syN(r.value) || 0; else if (k.startsWith('return_')) (S.returns = S.returns || {})[k.slice(7)] = syN(r.value) || 0; }); n.push('ตั้งค่า'); }
  const ho = syObjs(tabs.Holdings); if (ho.length){ S.insts = ho.map(r => ({id:String(r.id), name:String(r.name), cls:String(r.class), value:syN(r.value) || 0, cost:syN(r.cost), buy:syB(r.buy), ...(r.kind ? {kind:String(r.kind)} : {}), ...(syN(r.units) ? {units:syN(r.units)} : {})})); n.push('พอร์ต ' + ho.length); }
  const tr = syObjs(tabs.Transactions); if (tr.length){ TX = {}; tr.forEach(r => { const d = String(r.date).slice(0, 10), m = d.slice(0, 7); if (!m) return; (TX[m] = TX[m] || []).push({id:String(r.id), date:d, type:String(r.type), amt:syN(r.amount) || 0, cat:String(r.category || ''), note:String(r.note || ''), ...(r.holding_id ? {inst:String(r.holding_id)} : {}), ...(r.payment ? {pay:String(r.payment)} : {}), ...(syN(r.units) ? {units:syN(r.units)} : {}), ...(syN(r.price) ? {price:syN(r.price), cur:String(r.currency || 'THB'), fx:syN(r.fx) || 1} : {})}); }); n.push('รายการ ' + tr.length); }
  const sn = syObjs(tabs.Snapshots); if (sn.length){ S.snaps = {}; sn.forEach(r => { const k = String(r.month).slice(0, 7), b = r.long === '' ? undefined : {long:syN(r.long) || 0, low:syN(r.low) || 0, foreign:syN(r.foreign) || 0, cash:syN(r.cash) || 0, biz:syN(r.biz) || 0}; S.snaps[k] = {nw:syN(r.nw) || 0, port:syN(r.portfolio) || 0, cash:syN(r.cash_total) || 0, debt:syN(r.debt) || 0, ...(b ? {b} : {}), imp:false, date:String(r.date).slice(0, 10)}; }); n.push('สรุปรายเดือน ' + sn.length); }
  const go = syObjs(tabs.Goals); if (go.length){ S.goals = go.map(r => ({id:String(r.id), name:String(r.name), amt:syN(r.amount) || 0, years:syN(r.years) || 1, ...(r.linked ? {links:String(r.linked).split(';').filter(Boolean)} : {})})); n.push('เป้าหมาย ' + go.length); }
  const hh = syObjs(tabs.HoldingHistory); if (hh.length && typeof HISTH !== 'undefined'){
    HISTH.length = 0; HISTH_MONTHS.length = 0; Object.keys(HIST_FX).forEach(k => delete HIST_FX[k]); Object.keys(HISTU).forEach(k => delete HISTU[k]); mergeUserMonths.did = 1;
    syObjs(tabs.FX).forEach(r => { const k = String(r.month).slice(0, 7); if (k) HIST_FX[k] = syN(r.usd_thb); });
    const by = {}; hh.forEach(r => { const k = String(r.month).slice(0, 7), nm = String(r.holding); let h = by[nm]; if (!h){ h = by[nm] = {n:nm, g:String(r.bucket), m:{}}; HISTH.push(h); HISTU[nm] = {usd:false, d:syB(r.dividend), u:{}}; } const fx = syN(r.fx_usd_thb); if (fx){ HISTU[nm].usd = true; if (!HIST_FX[k]) HIST_FX[k] = fx; } const un = syN(r.units); h.m[k] = [syN(r.value) || 0, syN(r.cost), ...(un ? [un] : [])]; if (un) HISTU[nm].u[k] = un; if (!HISTH_MONTHS.includes(k)) HISTH_MONTHS.push(k); });
    HISTH_MONTHS.sort(); S.hm = {}; n.push('ประวัติรายตัว ' + HISTH.length + ' ตัว');
  }
  S.histAuto = true; return n;
}
async function syPull(){
  if (syBusy || !ready) return; syBusy = true; syMsg('กำลังดึง...');
  try { const j = await syCall('read'), n = syApply(j.tabs); flush(); Object.keys(TX).forEach(m => saveMonth(m)); syLast = syHash(); renderAll(); syMsg('ดึงจากชีตแล้ว: ' + (n.join(' · ') || 'ชีตยังว่าง ไม่มีอะไรเปลี่ยน') + ' · ' + new Date().toLocaleTimeString('th-TH')); }
  catch (e) { syMsg('ดึงไม่สำเร็จ: ' + e.message); } syBusy = false;
}
async function syPush(quiet){
  if (syBusy || !ready) return; syBusy = true; if (!quiet) syMsg('กำลังส่ง...');
  try { const b = syBuild(); await syCall('write', b); syLast = JSON.stringify(b.tabs); syMsg('ส่งไปชีตแล้ว ' + new Date().toLocaleTimeString('th-TH')); }
  catch (e) { syMsg('ส่งไม่สำเร็จ: ' + e.message); } syBusy = false;
}
function syInit(){
  const set = document.getElementById('set'); if (!set || document.getElementById('syncCard')) return;
  const d = document.createElement('div'); d.className = 'card'; d.id = 'syncCard';
  d.innerHTML = '<h2>เชื่อมกับ Google Sheet</h2><div class="mut">ใส่ลิงก์ Web app จาก Apps Script และรหัสที่ตั้งไว้ในสคริปต์ ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น</div><label>ลิงก์ Web app<input id="syUrl" type="url" placeholder="https://script.google.com/macros/s/.../exec"></label><label>รหัส<input id="syTok" type="password" autocomplete="off"></label><label style="flex-direction:row;display:flex;gap:8px;align-items:center"><input id="syAuto" type="checkbox" style="width:auto"> ดึงจากชีตตอนเปิดแอป และส่งให้เองเมื่อมีการเปลี่ยน</label><div class="row"><button id="syPull">ดึงจากชีต</button><button class="pri" id="syPush">ส่งไปชีต</button></div><div class="mut" id="syMsg" role="status"></div>';
  set.appendChild(d); const u = document.getElementById('syUrl'), t = document.getElementById('syTok'), a = document.getElementById('syAuto');
  u.value = SY.url || ''; t.value = SY.token || ''; a.checked = !!SY.auto;
  u.oninput = () => { SY.url = u.value.trim(); sySave(); }; t.oninput = () => { SY.token = t.value.trim(); sySave(); }; a.onchange = () => { SY.auto = a.checked; sySave(); };
  document.getElementById('syPull').onclick = syPull; document.getElementById('syPush').onclick = () => syPush();
  syStartAuto();
  setInterval(() => { if (SY.auto && SY.url && ready && !syBusy){ const h = syHash(); if (syLast && h && h !== syLast) syPush(true); else if (!syLast) syLast = h; } }, 8000);
}
syInit();
