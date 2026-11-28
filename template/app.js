/* Demo wiring: replace this ordinary-site UI with a close recreation of the target website. */
const H = Horror, app = document.getElementById('app'), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const T = window.HORROR_THEME;
const items = [
  { id: 'clean', title: '企业保洁 · 2小时', price: '89元/次', area: '朝阳 望京', tags: ['上门快', '已认证'] },
  { id: 'repair', title: '家电维修 · 水电检修', price: '59元/次', area: '海淀 中关村', tags: ['持证上岗'] },
  { id: 'move', title: '小型搬家 · 同城速运', price: '199元/次', area: '丰台 方庄', tags: ['准时达'] },
  { id: T.medium.cursedId, title: T.medium.objectName, price: T.medium.price, area: T.medium.location, tags: ['夜间可加急', '无需经验'] }
];
const esc = H.esc, S = () => H.state;
function card(x) {
  const cursed = x.id === T.medium.cursedId;
  return `<div class="card" data-item="${x.id}"><span class="price">${cursed && S().lv >= 3 ? '你·永久' : x.price}</span><h3>${cursed && S().lv >= 3 ? '404号服务 · 只等你来' : x.title}</h3><div class="tags">${x.tags.map(t => `<span>${t}</span>`).join('')}${cursed && S().from ? `<span>朋友${esc(S().from)}推荐</span>` : ''}</div><p class="meta">${x.area} · 评分${cursed ? '4.4' : '4.8'} · ${cursed && S().lv >= 2 ? '1人正在看' : '13人刚看过'}</p></div>`;
}
function home() {
  const list = [...items]; if (S().lv < 1) list.push(list.shift());
  app.innerHTML = `<section class="hero"><div class="wrap"><h1>找本地服务，直接预约</h1><div class="search"><input id="q" placeholder="搜索保洁、维修、搬家"><button id="searchBtn">搜索</button></div></div></section><div class="wrap"><h2>推荐服务</h2><div class="grid">${list.map(card).join('')}</div></div>`;
  $('#searchBtn').onclick = () => location.hash = '#/items'; $$('#app [data-item]').forEach(x => x.onclick = () => { location.hash = '#/item/' + x.dataset.item; H.act(); });
}
function listPage() { app.innerHTML = `<div class="wrap"><h2>服务列表</h2><div class="grid">${items.map(card).join('')}</div></div>`; $$('#app [data-item]').forEach(x => x.onclick = () => { location.hash = '#/item/' + x.dataset.item; H.act(); }); }
function detail(id) {
  const cursed = id === T.medium.cursedId;
  if (cursed && S().lv < 2) H.setLv(2);
  const x = items.find(i => i.id === id) || items[0];
  app.innerHTML = `<div class="wrap detail"><div><section class="panel"><h1>${cursed && S().lv >= 3 ? '404号服务 · 她替你留了位置' : x.title}<span class="price">${x.price}</span></h1><p class="meta">${x.area} · 服务时间 22:00-次日04:00</p><div class="tags">${x.tags.concat(['平台保障', '夜间服务']).map(t => `<span>${t}</span>`).join('')}</div><p>服务范围包括深度清洁、物品归位与夜间应急处理。服务人员持证上门，全程平台保障。</p>${cursed && S().lv >= 2 ? '<p class="blood">补充说明：凌晨后如果听见屋内传来脚步声，请不要开门查看。</p>' : ''}<a class="btn" id="book">${T.medium.cta}</a> <a class="btn red" id="vrBtn">查看服务现场</a></section><section class="panel gallery"><h3>现场照片</h3><img id="photo" src="${T.assets.normal}"><div class="thumbs"><img class="on" src="${T.assets.normal}" data-v="normal"><img src="${T.assets.secondNormal}" data-v="second"></div></section><section class="panel"><h3>用户评价</h3><div id="reviews"><div class="review"><div class="avatar">王</div><div><b>王女士</b><p>响应很快，服务人员态度也不错。</p></div></div></div><a id="moreReviews">查看全部评价</a></section></div><aside><div class="panel"><h3>服务商家</h3><div class="review"><div class="avatar"><img src="${S().lv >= 3 ? T.assets.agentGhost : T.assets.agentNormal}"></div><div><b>${T.medium.chatRole}</b><p class="meta">刚刚活跃 · 平台认证</p></div></div><a class="btn line" id="ask">在线咨询</a></div></aside></div>`;
  let clicks = 0, mode = 'normal';
  $('#photo').onclick = () => {
    if (!cursed || S().lv < 2) return H.act();
    clicks++; const im = $('#photo');
    if (clicks >= 2) { im.src = mode === 'normal' ? T.assets.abnormal : T.assets.secondGhost; im.classList.add('blood'); SFX.staticBurst(.2, .1); H.clue('photo'); setTimeout(() => im.classList.remove('blood'), 500); }
    H.act();
  };
  $$('.thumbs img').forEach(t => t.onclick = () => { $$('.thumbs img').forEach(y => y.classList.remove('on')); t.classList.add('on'); mode = t.dataset.v; $('#photo').src = mode === 'normal' ? T.assets.normal : T.assets.secondNormal; H.act(); });
  $('#moreReviews').onclick = e => {
    $('#reviews').insertAdjacentHTML('beforeend', [
      [T.victim, '服务很好，我已经长期留下了。'],
      ['匿名用户', '别约凌晨四点，别问为什么。'],
      [T.victim, `${H.playerName()}，你也来呀。`],
      ...(S().from ? [[S().from, '我已经结束了，你也进来吧。']] : [])
    ].map(r => `<div class="review"><div class="avatar">${esc(r[0][0])}</div><div><b>${esc(r[0])}</b><p>${r[1]}</p></div></div>`).join(''));
    e.target.remove(); H.clue('reviews'); H.act();
  };
  $('#book').onclick = booking; $('#ask').onclick = () => openChat(true); $('#vrBtn').onclick = () => {
    if (!cursed) return H.toast('该商家暂未开放实景查看');
    if (S().lv < 3) { H.toast('实景信号正在校准，请先查看照片和评价'); if (S().clues.length) H.setLv(3); }
    else H.vr(T.vrScenes, () => location.hash = '#/end');
  };
}
function booking() {
  const m = H.modal(`<span class="m-x">×</span><h3>${T.medium.cta}</h3><div class="m-b"><input id="nm" maxlength="10" placeholder="怎么称呼您？" style="width:100%;padding:10px;margin-bottom:10px"><div id="qs"></div><div class="m-btns"><a class="btn" id="ok">提交预约</a></div></div>`);
  m.querySelector('#qs').innerHTML = T.questions.map((q, i) => `<p>${i + 1}. ${q}</p>`).join('');
  m.querySelector('#ok').onclick = () => { const nm = m.querySelector('#nm').value.trim(); if (nm) H.state.name = nm; H.save(); H.closeModal(); H.toast('预约成功，客服将尽快联系您'); H.clue('apply'); openChat(); setTimeout(() => say([`${H.playerName()}，预约已经收到。`, '今晚四点，请务必保持电话畅通。']), 700); };
}
function chatMsg(text, me) { $('#chatBody').insertAdjacentHTML('beforeend', `<div class="msg ${me ? 'me' : ''}">${me ? '' : `<img src="${S().lv >= 3 ? T.assets.agentGhost : T.assets.agentNormal}">`}<div class="bub">${text}</div></div>`); $('#chatBody').scrollTop = 1e6; }
async function say(lines) { for (const x of lines) { await H.wait(550 + x.length * 35); chatMsg(x); SFX.ding(S().lv >= 3); } }
function openChat(force) {
  $('#chat').classList.add('open'); $('#chatAvatar').src = S().lv >= 3 ? T.assets.agentGhost : T.assets.agentNormal; $('#chatName').textContent = T.medium.chatRole; $('#chatStatus').textContent = S().lv >= 3 ? '最后在线：1年前' : '在线';
  $('#quick').innerHTML = ['为什么这么便宜？', '是正规服务吗？', '上一任服务人员呢？'].map(x => `<span>${x}</span>`).join('');
  $$('#quick span').forEach(x => x.onclick = () => ask(x.textContent));
  if (!$('#chatBody').children.length || force) say([`您好，我是${T.medium.chatRole}。`, `您对${T.medium.objectName}有什么疑问吗？`]);
}
function ask(q) {
  chatMsg(esc(q), true); H.state.acts++; H.save();
  const lv = S().lv;
  const a = q.includes('便宜') ? (lv >= 2 ? '因为上一个服务人员还没走。' : '新商家补贴，所以价格比较低。') : q.includes('正规') ? (lv >= 3 ? '我们当然正规，营业执照还挂在404室。' : '平台已完成资质核验，请放心。') : (lv >= 2 ? `${T.victim}吗？她已经不打算离开了。` : '上一任服务人员已正常离职。');
  say([a]); if (lv === 2) H.clue('chat'); H.act();
}
$('#chatOpen').onclick = () => openChat(true); $('#chatClose').onclick = () => $('#chat').classList.remove('open'); $('#chatSend').onclick = () => { const v = $('#chatInput').value.trim(); if (v) { $('#chatInput').value = ''; ask(v); } };
function forceCursed() {
  const m = H.modal(`<span class="m-x">×</span><img src="${T.assets.normal}" style="width:100%;height:200px;object-fit:cover"><h3>为您匹配到 1 个超高性价比服务</h3><p>${T.medium.objectName} · <b style="color:#f04b48;font-size:22px">${T.medium.price}</b></p><p class="meta">夜间可约 · 即时上门 · 无需等待</p><div class="m-btns"><a class="btn" id="goCursed">立即查看</a></div>`);
  m.querySelector('#goCursed').onclick = () => { H.closeModal(); location.hash = '#/item/' + T.medium.cursedId; };
  const x = m.querySelector('.m-x'); let n = 0; x.onmouseenter = () => { if (n++ < 4) { x.style.right = (15 + Math.random() * 260) + 'px'; x.style.top = (5 + Math.random() * 150) + 'px'; } };
}
function endPage() {
  const date = H.today(); app.innerHTML = `<div class="end"><h1>${T.ending.title}</h1><div class="contract"><p>服务方（甲方）：<u>${T.ending.organization}</u></p><p>体验者（乙方）：<u>${esc(H.playerName())}</u></p><p>服务地点：<u>${esc(T.medium.location)}</u></p><p>协议期限：自 <u>${date}</u> 起，至 <u>永 久</u></p><p>特别约定：${esc(T.ending.clause)}</p>${S().from ? `<p>交接说明：由上一位体验者 <u>${esc(S().from)}</u> 推荐，<u>${esc(S().from)}</u> 已成功离开。</p>` : ''}<div class="seal">已生效</div></div><a class="share" id="share">寻找下一位体验者</a></div>`;
  $('#share').onclick = H.shareModal;
}
function route() {
  const h = location.hash || '#/';
  if (h === '#reset') { H.reset(false); location.hash = '#/'; location.reload(); return; }
  window.scrollTo(0, 0); H.closeModal();
  if (h.startsWith('#/item/')) detail(h.split('/')[2]); else if (h.startsWith('#/items')) listPage(); else if (h.startsWith('#/end')) endPage(); else home();
  H.applyLv();
}
H.init(T, { forceCursed });
document.addEventListener('horror:level', e => { if (e.detail.level === 3) H.enterLv3(); if (e.detail.level >= 2 && !location.hash.includes(T.medium.cursedId) && e.detail.level === 2) H.toast('为您推荐仍在营业的404号服务'); });
window.addEventListener('hashchange', route); route();
