// pure calculations
const KEYS = ['intl','thai','bond','gold','crypto'];
function sumOf(o){ return KEYS.reduce((s,k)=>s+(Number(o[k])||0),0); }
// split `amount` into assets that are below target after investing it
function allocate(holdings, targets, amount){
  const total = sumOf(holdings) + amount, gap = {}, out = {};
  KEYS.forEach(k => gap[k] = Math.max(0, total * (Number(targets[k])||0) / 100 - (Number(holdings[k])||0)));
  const g = sumOf(gap); let used = 0, top = KEYS[0];
  KEYS.forEach(k => { out[k] = g > 0 ? Math.floor(amount * gap[k] / g) : 0; used += out[k]; if (gap[k] > gap[top]) top = k; });
  if (g > 0) out[top] += amount - used;
  return out;
}
function project(start, monthly, rate, months){
  let v = start; const a = [v];
  for (let i = 0; i < months; i++){ v = v * (1 + rate / 1200) + monthly; a.push(v); }
  return a;
}
function monthsToGoal(start, monthly, rate, goal){
  let v = start, n = 0;
  while (v < goal && n < 600){ v = v * (1 + rate / 1200) + monthly; n++; }
  return v >= goal ? n : null;
}
if (typeof module !== 'undefined') module.exports = { KEYS, sumOf, allocate, project, monthsToGoal };
// monthly plan: high-interest debt first, then emergency fund, then invest
function monthPlan(surplus, debt, cash, target){
  let left = Math.max(0, Math.floor(surplus));
  const pay = Math.min(left, Math.ceil(debt)); left -= pay;
  const gap = Math.max(0, Math.ceil(target - cash));
  const share = cash < target / 3 ? 1 : 0.5;
  const save = Math.min(gap, Math.floor(left * share)); left -= save;
  return { debt: pay, save, invest: left };
}
function needMonthly(start, rate, goal, months){
  if (project(start, 0, rate, months)[months] >= goal) return 0;
  let lo = 0, hi = goal;
  for (let i = 0; i < 50; i++){ const m = (lo + hi) / 2; if (project(start, m, rate, months)[months] >= goal) hi = m; else lo = m; }
  return Math.ceil(hi);
}
if (typeof module !== 'undefined') Object.assign(module.exports, { monthPlan, needMonthly });
