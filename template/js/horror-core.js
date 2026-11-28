/* Horror Core: reusable state machine, corruption effects, fake-system dialogs, flashlight VR and chain sharing. */
const Horror = (() => {
  let T, S, hooks = {}, idleTimer, appliedLv = -1;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const nowStr = () => new Date().toTimeString().slice(0, 5);
  const today = () => new Date().toISOString().slice(0, 10);
  const fresh = () => ({ lv: 0, acts: 0, name: '', from: '', clues: [], dialogs: 0, ended: false, start: Date.now(), lvAt: Date.now(), actsAt: 0, forced: false });
  function load() {
    try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(T.key) || '{}')); } catch (_) { S = fresh(); }
    const from = (new URLSearchParams(location.search).get('from') || '').replace(/[<>'"&]/g, '').trim().slice(0, 10);
    if (from && from !== S.from) { S = fresh(); S.from = from; }
    if (!from && location.hash === '#reset') reset(false);
  }
  const save = () => localStorage.setItem(T.key, JSON.stringify(S));
  function reset(reload = true) { localStorage.removeItem(T.key); S = fresh(); save(); if (reload) location.reload(); }
  const playerName = () => S.name || '访客';
  const sinceLv = () => (Date.now() - S.lvAt) / 1000;
  function toast(msg, ms = 2400) { const el = $('#toast'); if (!el) return; el.innerHTML = msg; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), ms); }
  function modal(html) { const mask = $('#modalMask'), m = $('#modal'); if (!mask || !m) return null; m.innerHTML = html; mask.classList.add('open'); const x = m.querySelector('.m-x'); if (x) x.onclick = closeModal; return m; }
  function closeModal() { $('#modalMask')?.classList.remove('open'); }
  function act(n = 1) { S.acts += n; save(); tick(); }
  function clue(tag) { if (!S.clues.includes(tag)) { S.clues.push(tag); save(); applyLv(); } }
  function setLv(n) { if (n > S.lv) { S.lv = n; S.lvAt = Date.now(); S.actsAt = S.acts; save(); applyLv(true); } }
  function applyLv(changed) {
    document.body.className = document.body.className.replace(/\blv\d\b/g, '').trim() + ' lv' + S.lv;
    document.documentElement.dataset.lv = S.lv;
    $('#noise').style.opacity = S.lv >= 3 ? .18 : S.lv === 2 && S.clues.length ? .07 : 0;
    $('#vignette').style.opacity = S.lv >= 3 ? .75 : S.lv === 2 && S.clues.length ? .25 : 0;
    const brand = $('#brand'); if (brand) brand.textContent = S.lv >= 3 ? T.corruptedSiteName : T.normalSiteName;
    document.title = S.lv >= 3 ? `${T.corruptedSiteName} - 欢迎回来` : `${T.normalSiteName} - 本地生活服务`;
    if (changed) document.dispatchEvent(new CustomEvent('horror:level', { detail: { level: S.lv, state: S } }));
    appliedLv = S.lv;
  }
  function corruptOnce() {
    const els = $$('main p,main h1,main h2,main h3,main .meta').filter(e => e.textContent.length < 100);
    if (!els.length) return;
    const el = rnd(els), old = el.innerHTML;
    el.textContent = rnd(T.whispers).repeat(1 + Math.floor(Math.random() * 3)); el.classList.add('blood');
    setTimeout(() => { if (document.contains(el)) { el.innerHTML = old; el.classList.remove('blood'); } }, 420 + Math.random() * 500);
  }
  async function sysDialog() {
    if ($('#modalMask')?.classList.contains('open') || S.dialogs >= 4 || S.lv < 3) return;
    S.dialogs++; save();
    let bat = null; try { if (navigator.getBattery) bat = await navigator.getBattery(); } catch (_) { }
    const list = [
      [`检测到您的房间内有 <b>2</b> 人。`, ['是', '是']],
      [`您的屏幕太亮了。<br>TA看得见你。是否调暗？`, ['调暗', '不']],
      [`请不要关闭页面。<br>上一个关闭页面的人，后来再也没有上线。`, ['我知道了']],
      [bat ? `您的设备电量剩余 <b>${Math.round(bat.level * 100)}%</b>。<br>${bat.charging ? '充电线请不要拔。' : '撑不到天亮了。'}` : `现在是 <b>${nowStr()}</b>。<br>您房间的灯，还亮着吗？`, ['……']]
    ];
    const [msg, btns] = list[(S.dialogs - 1) % list.length];
    const m = modal(`<div class="m-h">${esc(T.normalSiteName)}安全提示</div><div class="m-b"><p style="font-size:16px;line-height:1.9">${msg}</p><div class="m-btns">${btns.map(b => `<a class="btn">${b}</a>`).join('')}</div></div>`);
    SFX.ding(true); m?.querySelectorAll('.btn').forEach(b => b.onclick = () => { if (b.textContent === '调暗') document.documentElement.style.filter = 'saturate(.45) brightness(.72) contrast(1.1) sepia(.14)'; closeModal(); act(); });
  }
  function tick() {
    const elapsed = (Date.now() - S.start) / 1000;
    if (S.lv === 0 && (S.acts >= 2 || elapsed > 18)) setLv(1);
    else if (S.lv === 1 && !S.forced && (S.acts >= 5 || sinceLv() > 30)) { S.forced = true; save(); hooks.forceCursed?.(); }
    else if (S.lv === 2 && (S.clues.length >= 2 || S.acts - S.actsAt >= 10 || sinceLv() > 65)) setLv(3);
  }
  function install() {
    document.addEventListener('click', e => { SFX.init(); const t = e.target.closest('[data-horror-act]'); if (t?.dataset.horrorAct) act(); }, { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (S.lv < 2) return;
      if (document.hidden) { document._oldTitle = document.title; document.title = S.lv >= 3 ? rnd(['别走', '你还在吗？', '我在你后面', '回来']) : '(1) 您有一条新消息'; }
      else { document.title = document._oldTitle || document.title; if (S.lv >= 3) toast('你回来了。'); }
    });
    document.addEventListener('mousemove', () => { $('#lurker')?.classList.remove('on'); clearTimeout(idleTimer); if (S.lv === 3) idleTimer = setTimeout(() => { const l = $('#lurker'); const im = l?.querySelector('img'); if (im) im.src = T.assets.jumpscare; l?.classList.add('on'); SFX.whisper(1.4, .12); }, 7000); });
    window.addEventListener('popstate', () => { if (S.lv >= 3) { try { history.pushState(null, '', location.href); } catch (_) { } toast('您要去哪里？事情还没结束。'); SFX.ding(true); } });
    window.addEventListener('beforeunload', e => { if (S.lv === 3) { e.preventDefault(); e.returnValue = ''; } });
    setInterval(() => {
      tick();
      if (S.lv === 2 && S.clues.length && Math.random() < .02) corruptOnce();
      if (S.lv === 3) {
        if (Math.random() < .15) corruptOnce();
        if (Math.random() < .04) { document.body.classList.add('flicker'); SFX.staticBurst(.15, .12); setTimeout(() => document.body.classList.remove('flicker'), 450); }
        if (Math.random() < .04) SFX.knock(3, .34, .46);
        if (sinceLv() > 10 && Math.random() < .06) sysDialog();
      }
    }, 1000);
  }
  function enterLv3() {
    document.body.classList.add('flicker'); setTimeout(() => document.body.classList.remove('flicker'), 550);
    SFX.staticBurst(.5, .25); SFX.droneOn(1); SFX.musicBox(true, .07);
    try { history.pushState(null, '', location.href); history.pushState(null, '', location.href); } catch (_) { }
  }
  function noiseLoop() {
    const c = $('#noise'), x = c?.getContext('2d'); if (!c || !x) return;
    const draw = () => { c.width = innerWidth; c.height = innerHeight; const d = x.createImageData(c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 24; } x.putImageData(d, 0, 0); };
    draw(); setInterval(draw, 95); addEventListener('resize', draw);
  }
  function vr(scenes, onDone) {
    const root = $('#vr'); if (!root) return;
    S.lv = 4; save(); document.body.className = 'lv4'; SFX.stopAll(); SFX.droneOn(2); SFX.heartbeat(1.2);
    root.className = 'open'; root.innerHTML = `<div class="vr-intro"><small>${esc(T.normalSiteName)} · 实景核验</small><h1>TA已经坐在里面了。</h1><p>建议佩戴耳机，体验更佳</p><button class="btn red" id="vrStart">进入</button></div>`;
    $('#vrStart').onclick = () => scene(0);
    let idx = 0, ghostFound = false;
    function scene(i) {
      idx = i; const sc = scenes[i]; if (!sc) return finish();
      root.innerHTML = `<div class="vr-scene" style="background-image:url('${sc.img}')"></div><div class="vr-dark"></div><div class="vr-ui">${esc(sc.label)} · ${esc(sc.hint || '')}<br>${i + 1} / ${scenes.length}</div><button class="vr-next">${i === scenes.length - 1 ? '离开这里' : '继续查看'}</button>`;
      const dark = root.querySelector('.vr-dark'), img = root.querySelector('.vr-scene');
      let lx = 0, ly = 0, still = 0;
      root.onmousemove = e => {
        const x = e.clientX, y = e.clientY; dark.style.setProperty('--x', x + 'px'); dark.style.setProperty('--y', y + 'px');
        img.style.transform = `translate(${(innerWidth / 2 - x) / 45}px,${(innerHeight / 2 - y) / 45}px) scale(1.04)`;
        if (Math.abs(x - lx) < 7 && Math.abs(y - ly) < 7) still += 80; else still = 0; lx = x; ly = y;
        if (!ghostFound && sc.ghost && still > 950) { ghostFound = true; img.style.backgroundImage = `url('${sc.ghost}')`; SFX.staticBurst(.5, .24); SFX.whisper(1.8, .18); clue('vr-ghost'); }
      };
      root.querySelector('.vr-next').onclick = () => { SFX.step(1); scene(i + 1); };
    }
    async function finish() {
      root.innerHTML = ''; SFX.heartStop(); await wait(1700);
      root.style.backgroundImage = `url('${T.assets.jumpscare}')`; root.style.backgroundSize = 'cover'; root.style.backgroundPosition = 'center'; root.classList.add('shake');
      $('#flash').animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 360 }); SFX.scream(1.7); await wait(1100);
      root.classList.remove('open', 'shake'); root.style.backgroundImage = ''; SFX.stopAll(); S.lv = 5; S.ended = true; save(); onDone?.();
    }
  }
  function shareUrl(name) { const base = location.origin + location.pathname; return name ? `${base}?from=${encodeURIComponent(name)}` : base; }
  async function copyText(txt) { try { await navigator.clipboard.writeText(txt); return true; } catch (_) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); return true; } }
  function shareModal() {
    const m = modal(`<span class="m-x">×</span><div class="m-h" style="text-align:center">寻找下一位体验者</div><div class="m-b"><p style="font-size:13px;color:#666;line-height:1.7">把链接发给朋友。页面开始时仍然正常，但剧情里会悄悄出现你的名字。</p><input id="shareName" maxlength="10" value="${esc(S.name)}" placeholder="你的称呼" style="width:100%;padding:10px;margin:8px 0"><div class="m-btns"><a class="btn red" id="copyShare">复制专属链接</a></div></div>`);
    m.querySelector('#copyShare').onclick = async () => { const url = shareUrl(m.querySelector('#shareName').value.trim()); await copyText(url); toast('链接已复制'); };
  }
  function init(theme, customHooks = {}) {
    T = theme; hooks = customHooks; load(); install(); noiseLoop(); applyLv();
    document.dispatchEvent(new CustomEvent('horror:ready', { detail: { state: S, theme: T } }));
    return api;
  }
  const api = { init, act, clue, setLv, toast, modal, closeModal, applyLv, corruptOnce, sysDialog, enterLv3, vr, shareModal, shareUrl, reset, save, esc, rnd, wait, nowStr, today, playerName, get state() { return S; }, get theme() { return T; } };
  return api;
})();
