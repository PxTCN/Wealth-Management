// ---------- รหัสเข้าแอป: ล็อกหน้าจอ + เข้ารหัสลิงก์/รหัสที่ใช้เชื่อม Google Sheet (AES-GCM, PBKDF2)
const LK = 'finance-lock', lkTe = new TextEncoder(), lkTd = new TextDecoder();
window.LK_KEY = null;
const lkB64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), lkUn = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const lkCfg = () => { try { return JSON.parse(localStorage.getItem(LK)); } catch (e) { return null; } };
async function lkDerive(pw, salt){ const m = await crypto.subtle.importKey('raw', lkTe.encode(pw), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:250000, hash:'SHA-256'}, m, {name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt']); }
async function lkSeal(text){ const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, window.LK_KEY, lkTe.encode(text)); return {iv:lkB64(iv), ct:lkB64(ct)}; }
async function lkOpen(o){ return lkTd.decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:lkUn(o.iv)}, window.LK_KEY, lkUn(o.ct))); }
async function lkTry(pw){ const c = lkCfg(); if (!c) return true; try { const k = await lkDerive(pw, lkUn(c.salt)); window.LK_KEY = k; if (await lkOpen(c.check) !== 'ok'){ window.LK_KEY = null; return false; } return true; } catch (e) { window.LK_KEY = null; return false; } }
function lkOverlay(){
  document.documentElement.classList.add('locked'); let o = document.getElementById('lockOv'); if (o) return;
  o = document.createElement('div'); o.id = 'lockOv'; o.innerHTML = '<div class="card" style="max-width:340px;margin:20vh auto 0"><h2>🔒 การเงินของฉัน</h2><label>รหัสเข้าแอป<input id="lkPw" type="password" autocomplete="current-password"></label><button class="pri" id="lkGo" style="width:100%;margin-top:10px">เข้าใช้งาน</button><div class="mut" id="lkErr" role="alert"></div></div>';
  document.body.appendChild(o); const pw = o.querySelector('#lkPw'), err = o.querySelector('#lkErr'); let fails = 0;
  const go = async () => { err.textContent = 'กำลังตรวจ...'; if (await lkTry(pw.value)){ pw.value = ''; document.documentElement.classList.remove('locked'); o.remove(); if (typeof syUnlocked === 'function') syUnlocked(); } else { fails++; err.textContent = 'รหัสไม่ถูกต้อง'; pw.value = ''; document.getElementById('lkGo').disabled = true; setTimeout(() => { const b = document.getElementById('lkGo'); if (b) b.disabled = false; }, Math.min(30, fails * 2) * 1000); } };
  o.querySelector('#lkGo').onclick = go; pw.onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => pw.focus(), 50);
}
function lkCard(){
  const set = document.getElementById('set'); if (!set || document.getElementById('lkCard')) return;
  const d = document.createElement('div'); d.className = 'card'; d.id = 'lkCard'; set.appendChild(d);
  const draw = () => { const on = !!lkCfg(); d.innerHTML = '<h2>รหัสเข้าแอป</h2><div class="mut">' + (on ? 'เปิดอยู่: ต้องใส่รหัสทุกครั้งที่เปิดแอป และล็อกใหม่เองหลังพักหน้าจอเกิน 5 นาที' : 'ตั้งรหัสเพื่อล็อกหน้าแอป และเข้ารหัสลิงก์/รหัสที่ใช้เชื่อม Google Sheet ในเครื่องนี้') + '</div>' + (on ? '<div class="row"><button id="lkOff">ปิดรหัส</button><button id="lkNow">ล็อกเดี๋ยวนี้</button></div>' : '<label>รหัสใหม่ (อย่างน้อย 6 ตัว)<input id="lkP1" type="password" autocomplete="new-password"></label><label>ยืนยันรหัส<input id="lkP2" type="password" autocomplete="new-password"></label><button class="pri" id="lkSet">ตั้งรหัส</button>') + '<div class="mut" id="lkMsg" role="status"></div><div class="mut">ข้อควรรู้: รหัสนี้ล็อกหน้าแอปและปกป้องรหัสเชื่อมชีต แต่ข้อมูลที่แอปเก็บพักไว้ในเบราว์เซอร์ไม่ได้เข้ารหัส ถ้ากลัวคนใช้เครื่องของคุณ ให้ล็อกเครื่องด้วย รหัสหายกู้คืนไม่ได้ แต่ข้อมูลตัวจริงยังอยู่ในชีต</div>';
    const msg = t => d.querySelector('#lkMsg').textContent = t;
    if (on){ d.querySelector('#lkOff').onclick = async () => { localStorage.removeItem(LK); const k = window.LK_KEY; window.LK_KEY = null; if (typeof sySave === 'function') await sySave(); draw(); msg('ปิดรหัสแล้ว'); }; d.querySelector('#lkNow').onclick = () => { window.LK_KEY = null; lkOverlay(); }; }
    else d.querySelector('#lkSet').onclick = async () => { const a = d.querySelector('#lkP1').value, b = d.querySelector('#lkP2').value; if (a.length < 6) return msg('รหัสสั้นเกินไป'); if (a !== b) return msg('รหัสสองช่องไม่ตรงกัน'); const salt = crypto.getRandomValues(new Uint8Array(16)); window.LK_KEY = await lkDerive(a, salt); localStorage.setItem(LK, JSON.stringify({salt:lkB64(salt), check:await lkSeal('ok')})); if (typeof sySave === 'function') await sySave(); draw(); msg('ตั้งรหัสแล้ว'); };
  }; draw();
}
(() => { if (lkCfg()) lkOverlay(); lkCard(); let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (hid && lkCfg() && Date.now() - hid > 300000){ window.LK_KEY = null; lkOverlay(); } }); })();
