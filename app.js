/* 青云直聘 · 原创网页恐怖游戏主逻辑 */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const app = $('#app'), body = document.body;
const KEY = 'qingyun_job_horror_v1';
const pad = n => String(n).padStart(2, '0');
const nowStr = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
const fresh = () => ({ lv: 0, acts: 0, name: '', from: '', applied: false, chat: 0, clues: [], views: 0, ended: false, tip: false, forced: false, dialogs: 0, white: false, start: Date.now(), lvAt: Date.now(), actsAt: 0 });
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) { S = fresh(); }
const fromUrl = (new URLSearchParams(location.search).get('from') || '').replace(/[<>'"&]/g, '').trim().slice(0, 10);
if (fromUrl && fromUrl !== S.from) { S = fresh(); S.from = fromUrl; }
if (location.hash === '#reset') { S = fresh(); S.from = fromUrl; location.hash = '#/'; }
if (S.lv === 4) S.lv = 3;
if (S.lv === 5) { S.lv = 0; S.ended = true; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) { } };
const sinceLv = () => (Date.now() - S.lvAt) / 1000;
const playerName = () => S.name || '新同事';
const A = n => `assets/${n}.jpg`;

/* ---------- 数据 ---------- */
const NORMAL_JOBS = [
  { id: 'j1', title: 'Java 开发工程师', salary: '25-40K·14薪', company: '云杉科技', logo: '云', area: '北京 望京', exp: '3-5年', edu: '本科', tags: ['五险一金', '弹性工作', '下午茶'], boss: '技术合伙人', time: '刚刚活跃', hot: true },
  { id: 'j2', title: '产品经理', salary: '20-35K', company: '山海出行', logo: '山', area: '北京 国贸', exp: '1-3年', edu: '本科', tags: ['双休', '年终奖', '地铁周边'], boss: '产品总监', time: '10分钟前活跃' },
  { id: 'j3', title: '新媒体运营', salary: '10-16K', company: '白日梦文化', logo: '白', area: '北京 朝阳', exp: '经验不限', edu: '大专', tags: ['年轻化团队', '带薪年假'], boss: '运营负责人', time: '30分钟前活跃' },
  { id: 'j4', title: '数据标注专员', salary: '6-9K', company: '方舟智能', logo: '方', area: '北京 海淀', exp: '经验不限', edu: '学历不限', tags: ['可远程', '培训上岗'], boss: '项目主管', time: '1小时前活跃' },
  { id: 'j5', title: '客户服务专员', salary: '7-10K', company: '青柠金融', logo: '柠', area: '北京 丰台', exp: '1年以内', edu: '大专', tags: ['排班制', '绩效奖金'], boss: '客服经理', time: '2小时前活跃' },
  { id: 'j6', title: '前端开发工程师', salary: '22-38K', company: '蓝湖网络', logo: '蓝', area: '北京 西二旗', exp: '3-5年', edu: '本科', tags: ['技术氛围好', '股票期权'], boss: '前端专家', time: '刚刚活跃' },
];
const CURSED = {
  id: 'j404', title: '夜班员工关系专员', salary: '44K·14薪', company: '青禾互动', logo: '青', area: '北京 望京 4层', exp: '经验不限', edu: '学历不限',
  tags: ['无经验', '今晚面试', '入职即转正', '包住宿'], boss: '李慧敏', time: '1年前活跃', special: true,
  desc: [
    '【岗位职责】负责夜间员工关系维护，陪伴加班同事，记录他们的状态。',
    '【任职要求】经验不限，学历不限，胆大心细，能在夜间独立办公。',
    '【薪酬福利】44K·14薪，入职即转正，公司提供员工宿舍与夜宵。',
    '【工作时间】22:00 - 次日 04:04，做四休四。'
  ]
};
const CITY_DATA = {
  北京: ['望京', '国贸', '朝阳', '海淀', '丰台', '西二旗'], 上海: ['张江', '徐汇', '静安', '杨浦', '漕河泾', '五角场'], 深圳: ['南山', '科技园', '福田', '宝安', '龙华', '前海'],
  广州: ['天河', '珠江新城', '海珠', '番禺', '白云', '黄埔'], 杭州: ['滨江', '西湖', '余杭', '未来科技城', '拱墅', '萧山'], 成都: ['高新', '天府三街', '武侯', '锦江', '青羊', '双流'],
  重庆: ['渝北', '观音桥', '江北嘴', '沙坪坝', '南岸', '九龙坡'], 武汉: ['光谷', '武昌', '汉口', '洪山', '汉阳', '东湖高新'], 南京: ['软件大道', '新街口', '江宁', '建邺', '鼓楼', '雨花台'],
  西安: ['高新', '雁塔', '碑林', '未央', '曲江', '长安']
};
let cityName = '北京';
const cityAreas = () => CITY_DATA[cityName] || CITY_DATA.北京;
function setCity(name, rerender = true) {
  if (!CITY_DATA[name]) return;
  cityName = name; const a = cityAreas();
  NORMAL_JOBS.forEach((j, i) => j.area = `${name} ${a[i % a.length]}`);
  CURSED.area = `${name} ${a[0]} 4层`;
  const cn = $('#cityNow'); if (cn) cn.textContent = name + '站';
  if (rerender) route();
}
function cityModal() {
  const m = modal(`<span class="m-x">×</span><div class="m-h">切换城市</div><div class="m-b"><div class="city-grid">${Object.keys(CITY_DATA).map(c => `<span class="${c === cityName ? 'on' : ''}" data-city="${c}">${c}</span>`).join('')}</div><p style="font-size:12px;color:#98a3aa;margin-top:14px">当前定位：${cityName}站</p></div>`);
  m.querySelectorAll('[data-city]').forEach(x => x.onclick = () => { closeModal(); setCity(x.dataset.city); act(); });
}
async function detectCity() {
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 1900);
    const r = await fetch('https://ipapi.co/json/', { signal: ctl.signal }); clearTimeout(tm);
    const d = await r.json(); const raw = String(d.city || '');
    const hit = Object.keys(CITY_DATA).find(c => raw.includes(c));
    if (hit && hit !== cityName) setCity(hit);
  } catch (_) { }
}
const AREA_CODE = { 北京: '010', 上海: '021', 深圳: '0755', 广州: '020', 杭州: '0571', 成都: '028', 重庆: '023', 武汉: '027', 南京: '025', 西安: '029' };
const funeralInfo = () => ({ name: `${cityName}青安殡仪服务中心`, tel: `${AREA_CODE[cityName] || '010'}-4444 0404`, addr: `${cityName}市${cityAreas()[0]}青安路4号` });
const jobPlace = () => CURSED.area.replace(/\s*4层$/, '');
const allJobs = () => [CURSED, ...NORMAL_JOBS];
const jobById = id => allJobs().find(j => j.id === id) || NORMAL_JOBS[0];
const normalTitle = j => S.lv >= 3 ? (j.special ? '夜班员工关系专员 · 你的工位已保留' : rnd(['夜班员工关系专员', '夜间前台 · 0404', '四层楼管专员', '永不离职专员'])) : j.title;
const salaryOf = j => S.lv >= 3 ? (j.special ? '你·永久' : rnd(['44K·14薪', '4层·永久', '你·月结'])) : j.salary;
const card = j => {
  const closed = !j.special && S.views >= 3 && S.lv < 2;
  const ghostTag = S.lv >= 3 ? rnd(['已入职', '别回头', '工位已满', '永不离职']) : null;
  return `<div class="job-card ${j.special && S.lv < 3 ? 'cursed' : ''} ${closed ? 'rented' : ''}" data-job="${j.id}">
    <div class="sub-li-top"><div class="job-title">${normalTitle(j)}</div><span class="boss-online">${j.special && S.lv >= 2 ? '0人在线' : '在线'}</span><div class="job-salary">${closed ? '停止招聘' : salaryOf(j)}</div></div>
    <div class="job-tags">${j.tags.slice(0, 3).map((t, i) => `<span class="${j.special || i === 0 ? 'hot' : ''}">${ghostTag || t}</span>`).join('')}${j.special && S.from && S.lv < 3 ? `<span>前同事${esc(S.from)}推荐</span>` : ''}${j.special && S.ended && S.lv < 3 ? `<span>原员工：${esc(playerName())}</span>` : ''}</div>
    <div class="sub-li-bottom"><span class="avatar co-logo">${j.special ? `<img src="${A(S.lv >= 3 ? 'hr_ghost' : 'hr_normal')}">` : j.logo}</span><div class="co-line"><b>${j.company}</b><small>${j.special ? (S.lv >= 2 ? '员工关系 · 夜间办公' : '企业服务 · 已认证') : '互联网 · 已认证'}<i>|</i>${j.area}</small></div></div>
  </div>`;
};

/* ---------- 通用组件 ---------- */
function toast(msg, ms = 2300) { const el = $('#toast'); el.innerHTML = msg; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), ms); }
function modal(html, cls = '') { const m = $('#modal'); m.className = 'modal ' + cls; m.innerHTML = html; $('#modalMask').classList.add('open'); const x = m.querySelector('.m-x'); if (x) x.onclick = closeModal; return m; }
function closeModal() { $('#modalMask').classList.remove('open'); }
function act(n = 1) { S.acts += n; save(); check(); }
function clue(tag) {
  if (!S.clues.includes(tag)) S.clues.push(tag); save(); applyLv(false);
  if (S.lv === 2 && S.clues.length === 1) setTimeout(() => { if (S.lv === 2 && !chatBusy) { openChat(); herSay(['你看得好仔细。', '是不是发现照片里多了一个人？']); } }, 5200);
  if (S.lv === 2 && (S.clues.length >= 2 || tag === 'apply') && !clue.pending) { clue.pending = true; setTimeout(() => { if (S.lv === 2) setLv(3); }, tag === 'apply' ? 5000 : 13000); }
}

/* ---------- 首页 ---------- */
const CATS = [['互联网/AI', 'Java · C/C++ · PHP'], ['电子/电气/通信', '电子工程师 · 硬件工程师'], ['产品', '产品经理 · 产品助理'], ['客服/运营', '客服专员 · 运营'], ['销售', '销售专员 · 电话销售'], ['人力/行政/法务', 'HR · 行政 · 法务'], ['财务/审计/税务', '会计 · 审计'], ['技工/普工', '普工 · 包装工'], ['生产/制造', '普工/操作工 · 学徒工']];
function catFlyout(i) {
  const [name, small] = CATS[i] || CATS[0];
  if (i === 0) return `<h4>${name}</h4>` + [['后端开发','Java　C/C++　PHP　Python　C#　Golang　Node.js　全栈工程师'],['前端/移动开发','前端开发工程师　Android　iOS　U3D　UE4　鸿蒙开发工程师'],['测试','测试工程师　软件测试　自动化测试　功能测试　性能测试'],['运维/技术支持','运维工程师　IT技术支持　网络工程师　系统工程师'],['人工智能','图像算法　自然语言处理　大模型算法　数据挖掘　推荐算法'],['销售技术支持','售前技术支持　售后技术支持　客户成功']].map(x=>`<div class="fly-row"><b>${x[0]}</b><p>${x[1]}</p></div>`).join('');
  const roles = small.split('·').map(x => x.trim()).filter(Boolean);
  const wide = roles.join('　');
  return `<h4>${name}</h4>` + [['热门岗位', `${wide}　${name}专员　${name}主管`],['高薪机会', `${roles[roles.length-1]||name}　资深${roles[0]||name}　${name}经理`],['经验不限', `${roles[0]||name}助理　${name}实习生　初级${roles[0]||name}`],['就近热招', `${cityAreas()[0]}${roles[0]||name}　${cityAreas()[1]||''}${name}专员`]].map(x=>`<div class="fly-row"><b>${x[0]}</b><p>${x[1]}</p></div>`).join('');
}
function home() {
  const jobs = [...NORMAL_JOBS];
  if (S.lv >= 1 || S.ended) jobs.unshift(CURSED); else jobs.splice(2, 0, CURSED);
  const showCursed = S.lv >= 1 || S.ended;
  app.innerHTML = `<div class="wrap">
    <div class="home-cats">
      <div class="cat-menu">${CATS.map((x, i) => `<div class="cat-row" data-cat="${i}" data-go="#/jobs"><span>${x[0]}</span><small>${x[1]}</small></div>`).join('')}<div class="cat-page">1 / 3 <b>‹</b><b>›</b></div><div class="cat-flyout" id="catFlyout">${catFlyout(0)}</div></div>
      <div class="banner-area" id="bannerArea">
        <div class="promo p1" data-go="${S.lv >= 2 ? '#/job/j404' : '#/jobs'}"><img class="promo-art" src="${A('promo_spring')}"><small>直聘热招</small><b>${S.lv >= 2 ? '夜班高薪岗，只等你入职' : '春招人才行动季'}</b><p>${S.lv >= 2 ? '44K·14薪 · 今晚面试 · 入职即转正' : '每天更新优质岗位，求职季简历直达招聘方'}</p><i>急招</i></div>
        <div class="promo p2" data-act="soon"><img class="promo-art" src="${A('promo_resume')}"><small>直聘简历</small><b>写好简历 找好工作</b><p>免费诊断 · 海量模板 · 智能润色</p><i>优化</i></div>
        <div class="promo p3" data-act="soon"><img class="promo-art" src="${A('promo_ai')}"><small>算法解决一切</small><b>算法工程师职位精选</b><p>查看精选职位</p><i>AI</i></div>
        <div class="promo p4" data-act="soon"><img class="promo-art" src="${A('promo_web')}"><small>最前端 有“钱”途</small><b>Web前端工程师职位精选</b><p>快速沟通</p><i>Web</i></div>
      </div>
      <div class="side-box"><div class="signup-box"><b>各大行业职位任你选</b><p>首次验证通过即可注册青云账号</p><input placeholder="+86　手机号"><div class="code-line"><input placeholder="短信验证码"><a>发送验证码</a></div><a class="btn" data-act="login">${S.name ? '查看面试邀约' : '登录 / 注册'}</a><small class="agree">已阅读并同意《用户协议》《隐私政策》</small></div><div class="company-brief"><span class="avatar">青</span><div><b>青禾互动</b><small>${S.lv >= 2 ? '企业认证 · 员工关系 · 4层' : '企业服务 · 500-999人 · 已上市'}</small></div></div><a class="btn line" data-job="j404">${S.lv >= 2 ? '查看夜班岗位' : '查看全部职位'}</a>
        <div class="notice">${S.lv >= 2 ? '<p class="red" data-job="j404">陈一诺，女，23岁，最后一次打卡地点：青禾互动4层</p>' : '<p class="red" data-job="j404">关于“青禾互动夜班岗位”不实传言的澄清声明</p>'}<p>2026春招薪酬报告发布</p><p>警惕收费培训、押金等求职诈骗</p></div>
      </div>
    </div>
    <div class="sec-head"><h2>热招职位</h2><div class="tabs"><span class="on">推荐</span><span>技术</span><span>产品</span><span>运营</span><span>客服</span><span>销售</span><span>服务</span></div></div>
    <div class="jobs-grid">${jobs.map(card).join('')}</div>
    <div class="stats"><div class="stat"><b>${S.lv >= 2 ? '1' : '4,208,441'}</b><span>位招聘者在线</span></div><div class="stat"><b>${S.lv >= 2 ? '44K' : '98.7%'}</b><span>${S.lv >= 2 ? '夜班专项薪资' : '职位真实率'}</span></div><div class="stat"><b>${S.lv >= 2 ? '4层' : '12,000+'}</b><span>${S.lv >= 2 ? '面试地点' : '认证企业'}</span></div><div class="stat"><b>${S.lv >= 2 ? '0' : '36,842'}</b><span>${S.lv >= 2 ? '人离职' : '今日新增职位'}</span></div></div>
  </div>`;
  clearTimeout(home._peek);
  if (showCursed && S.lv < 3) {
    const flash = () => { const im = $('.job-card[data-job="j404"] .avatar img'); if (!im) return; im.src = A('hr_ghost'); setTimeout(() => { if (document.contains(im)) im.src = A('hr_normal'); }, 360); home._peek = setTimeout(flash, 4200 + Math.random() * 3500); };
    home._peek = setTimeout(flash, 3500);
  }
  const fly = $('#catFlyout');
  $$('.cat-row').forEach(row => row.addEventListener('mouseenter', () => { if (fly) fly.innerHTML = catFlyout(+row.dataset.cat); }));
}

/* ---------- 职位列表 ---------- */
function jobsPage(q = '') {
  let rows = NORMAL_JOBS.slice();
  if (S.lv >= 1) rows.unshift(CURSED);
  if (S.lv >= 2 && q) rows = [CURSED];
  app.innerHTML = `<div class="wrap narrow"><div class="crumb"><a href="#/">首页</a> &gt; 职位${q ? ` &gt; “${esc(q)}”` : ''}</div>
    <div class="filter">${[['职位类型', ['不限', '技术', '产品', '运营', '客服', '人事行政']], ['薪资待遇', ['不限', '10K以下', '10-20K', '20-40K', '40K以上']], ['工作经验', ['不限', '经验不限', '1年以内', '1-3年', '3-5年']]].map(([k, arr]) => `<dl class="filter-row"><dt>${k}</dt><div>${arr.map((x, i) => `<dd class="${i ? '' : 'on'}">${x}</dd>`).join('')}</div></dl>`).join('')}</div>
    <div class="job-list full">${rows.map(card).join('')}</div></div>`;
  $$('.filter-row dd').forEach(d => d.onclick = () => { d.parentNode.querySelectorAll('dd').forEach(x => x.classList.remove('on')); d.classList.add('on'); act(); });
}

/* ---------- 职位详情 ---------- */
function detailPage(id) { app.innerHTML = `<div id="detailRoot"></div>`; renderDetail(id, $('#detailRoot'), false); }
let galSeen = {}, galIndex = 0, galTimer = null;
function renderDetail(id, root, compact) {
  const j = jobById(id), cursed = id === 'j404';
  if (!cursed && S.lv < 2) {
    S.views++; save();
    if (S.views >= 4) { toast('该职位刚刚停止招聘，为您推荐仍在急招的夜班高薪岗位', 2600); location.hash = '#/job/j404'; return; }
    if (S.views >= 2 && !S.nudged) { S.nudged = true; save(); setTimeout(() => { if (S.lv < 2 && !chatBusy) { openChat(); herSay(['你刚才看的那几个岗位都招满了。', '青禾互动这个夜班岗还在急招，44K，今晚就能面试。<br><a data-job="j404" style="color:#00a99b;font-weight:bold">点我直接查看 &gt;</a>']); } }, 1800); }
  }
  if (cursed && S.lv < 2) setLv(2);
  const gallery = cursed ? [['office_normal', '办公区 · 4层'], ['corridor_normal', '公司走廊'], ['interview_normal', '面试间'], ['desk_normal', '0404工位']] : [['office_normal', '办公环境'], ['interview_normal', '面试间'], ['corridor_normal', '公司走廊']];
  const reviews = cursed ? [
    ['匿名候选人', '★★', '2026-10-19', '公司照片看着挺正常，但我多点几下，办公区里好像突然站了个人。可能是光线问题。'],
    ['周先生', '★★★★★', '2026-09-08', '面试流程很快，HR李老师特别热情，就是面试时间只能约半夜。'],
    ['匿名候选人', '★★★', '2026-07-22', '薪资确实高得离谱，但办公楼晚上太安静了，电梯里只有自己的呼吸声。']
  ] : [
    ['王女士', '★★★★★', '2026-11-03', '沟通效率高，面试官很专业，整体体验不错。'],
    ['匿名候选人', '★★★★', '2026-10-11', '流程规范，反馈速度快。']
  ];
  const desc = cursed ? CURSED.desc.concat(S.lv >= 2 ? ['【补充说明】凌晨后请勿独自前往茶水间；如果听见有人敲键盘，不要查看工位。', '<span class="blood">【员工守则】入职后不得主动离职。她不喜欢空着的椅子。</span>'] : []) : [
    `【岗位职责】负责${j.title}相关工作，与业务团队协作完成项目目标。`,
    '【任职要求】具备良好的沟通能力和学习能力，有相关经验者优先。',
    '【薪酬福利】五险一金、带薪年假、绩效奖金、定期团建。'
  ];
  root.innerHTML = `<div class="job-hero ${cursed && S.lv >= 3 ? 'cursed' : ''}"><div class="job-hero-inner wrap">
    <div class="job-status">招聘中</div>
    <div class="title-line"><h1>${cursed && S.lv >= 3 ? '夜班员工关系专员 · 她替你留了位置' : normalTitle(j)}</h1><div class="salary">${salaryOf(j)}</div></div>
    <div class="base-meta"><span>📍 ${j.area}</span><span>💼 ${j.exp}</span><span>🎓 ${j.edu}</span></div>
    <div class="welfare">${j.tags.concat(['五险一金', '员工旅游']).slice(0, 7).map(t => `<span>${t}</span>`).join('')}</div>
    <div class="hero-actions"><a class="interest">♡ 感兴趣</a><a class="btn" data-act="chat">立即沟通</a></div>
  </div></div>
  <div class="detail-main wrap"><div class="detail-left">
    <section class="detail-card jd"><div class="sec-tools"><h3>职位描述</h3><span>◌ 微信扫码分享</span><span>△ 举报</span></div><div class="skill-tags">${j.tags.concat(['沟通能力', '员工关系', '夜间办公', '执行力']).map(t => `<span>${t}</span>`).join('')}</div>${desc.map(p => `<p>${p}</p>`).join('')}<div class="look-more">登录查看完整内容 ›</div>
      <div class="boss-box">${cursed ? `<img id="bossImg" src="${A(S.lv >= 3 ? 'hr_ghost' : 'hr_normal')}">` : `<span class="avatar boss-avatar">${j.logo}</span>`}<div style="flex:1"><b>${cursed ? '李慧敏' : j.boss}</b><small>${j.company} · ${cursed ? '招聘总监' : '招聘者'} · ${cursed ? (S.lv >= 2 ? '最后在线：1年前' : '刚刚活跃') : j.time}</small></div><div class="boss-actions"><a class="btn line" data-act="apply">投递简历</a><a class="btn red" data-act="vr">${cursed && S.lv >= 3 ? '进入面试间（她在等你）' : '视频/VR看公司'}</a></div></div>
    </section>
    <section class="detail-card company-env"><h3>公司环境</h3><div class="gallery-large"><div class="gallery-main"><img id="galImg" src="${A(gallery[0][0])}"><span class="gallery-cap" id="galCap">${gallery[0][1]}</span></div><div class="gallery-thumbs">${gallery.map((g, i) => `<img src="${A(g[0])}" data-i="${i}" class="${i ? '' : 'on'}">`).join('')}</div></div></section>
    <section class="detail-card company-sec"><h3>公司信息</h3><p>${j.company}成立于2016年，专注互联网服务。公司位于${j.area}，团队氛围年轻，晋升机制透明。${cursed && S.lv >= 2 ? '<span class="blood">工商状态：存续（但夜里没有灯）。</span>' : ''}</p><div class="company-photos"><img src="${A('lobby_normal')}"><img src="${A('desk_normal')}"><img src="${A('interview_normal')}"></div></section>
    <section class="detail-card reviews"><h3>面试评价（${cursed ? 13 : 2}）</h3><div id="reviewList">${reviews.map(reviewHtml).join('')}</div>${cursed ? '<a class="more-btn" id="moreReviews">查看全部评价（10条 · 含已离职员工）</a>' : ''}
    ${cursed && S.lv >= 2 ? `<div class="interview-box ${S.lv >= 3 ? 'cursed' : ''}" id="missingBox"><img id="missingImg" src="${A('candidate_normal')}"><div><h4>寻人启事</h4>${S.lv >= 3 ? `<p>${esc(playerName())}，于今日 ${nowStr()} 前往青禾互动4层参加夜间面试后失联。</p><p>前一任员工陈一诺已有人替班，无需再寻找。</p><p style="color:#d53b3b">——TA最后收到的消息是：“面试间已经开灯了。”</p>` : '<p>陈一诺，女，23岁，长发。2025年11月25日夜间前往青禾互动4层面试后失联。</p><p>如有线索请联系 138****0404。</p><p style="color:#a00">——她最后一条消息是：“offer下来了，就是楼里好像不止我一个活人。”</p>'}</div></div>` : ''}</section>
  </div><aside class="detail-side">
    <div class="login-panel"><h4>各大行业职位任你选</h4><p>首次验证通过即可注册青云账号</p><input placeholder="+86　手机号"><div class="code-line"><input placeholder="短信验证码"><a>发送验证码</a></div><a class="btn" data-act="login">登录 / 注册</a><small>已阅读并同意《用户协议》《隐私政策》</small></div>
    <div class="company-panel"><h4>公司基本信息</h4><div class="company-brief"><span class="avatar">${j.logo}</span><div><b>${j.company}</b><small>${cursed ? '企业服务 · 4层 · 夜间办公' : '互联网 · 100-499人'}</small></div></div><ul><li>已上市</li><li>10000人以上</li><li>互联网/企业服务</li></ul><a class="btn line" data-act="soon">查看全部职位</a></div>
    <div class="app-ad"><small>下载 App</small><b>找工作<br>上青云直聘，直接谈</b><i>Q</i></div>
  </aside></div>`;
  const thumbs = [...root.querySelectorAll('.gallery-thumbs img')];
  const main = root.querySelector('#galImg'), cap = root.querySelector('#galCap');
  galSeen = {}; galIndex = 0;
  const variant = idx => {
    const seen = galSeen[idx] || 0;
    if (!cursed || S.lv < 2) return null;
    if (idx === 0) { if (S.lv >= 3 || seen >= 3) return ['office_ghost', '办公区 · 她一直站在里面']; if (seen >= 2) return ['office_peek', '办公区 · 有什么贴着镜头']; }
    if (idx === 1 && seen >= 2) return ['corridor_ghost', S.lv >= 3 ? '走廊 · 她没有脚步声' : '公司走廊'];
    if (idx === 2 && seen >= 2) return ['interview_dark', S.lv >= 3 ? '面试间 · 轮到你了' : '面试间'];
    if (idx === 3 && seen >= 2) return ['desk_ghost', '0404工位 · 椅子还热着'];
    return null;
  };
  const show = (idx, force) => {
    clearTimeout(galTimer); galIndex = (idx + gallery.length) % gallery.length;
    let [img, label] = gallery[galIndex];
    if (cursed && S.lv >= 2) {
      galSeen[galIndex] = (galSeen[galIndex] || 0) + 1;
      const v = variant(galIndex);
      if (v && (force || galSeen[galIndex] >= 2 || S.lv >= 3)) { [img, label] = v; thumbs[galIndex].src = A(img); }
      else if (galIndex > 0) {
        const cur = galIndex; galTimer = setTimeout(() => { const vv = variant(cur); if (vv && cur === galIndex && document.contains(main)) { main.src = A(vv[0]); cap.textContent = vv[1]; thumbs[cur].src = A(vv[0]); SFX.staticBurst(.18, .09); clue('photo'); } }, 3000);
      }
    }
    main.src = A(img); cap.textContent = label;
    thumbs.forEach((t, k) => t.classList.toggle('on', k === galIndex));
    if (cursed && /ghost|peek|dark/.test(img) && S.lv >= 2 && !show.once) { show.once = 1; SFX.staticBurst(.25, .12); clue('photo'); }
    act(.4);
  };
  galSeen[0] = 1;
  main.onclick = () => cursed && show(galIndex, true);
  thumbs.forEach(t => t.onclick = () => show(+t.dataset.i));
  const more = root.querySelector('#moreReviews');
  if (more) more.onclick = () => {
    const time = S.lv >= 3 ? today() + ' ' + nowStr() : '2025-11-28';
    $('#reviewList').insertAdjacentHTML('beforeend', [
      ['陈一诺', '★★★★★', '2025-11-24', '面试通过了！工资高到不敢信，明天就入职。'],
      ['工号0404', '★', '2025-11-26', '四层的打印机，凌晨会自己打印离职申请。'],
      ['工号0404', '★', '2025-11-26', '别坐靠窗第四把椅子。'],
      ['陈一诺', '★★★★★', '2025-11-27', '我很好，请不要来公司找我。'],
      ['陈一诺', '★★★★★', '2025-11-27', '我很好我很好我很好我很好我很好'],
      ['李慧敏', '★★★★★', time, '岗位一直在，椅子也一直在。'],
      ['陈一诺', '★★★★★', time, `${S.name ? esc(S.name) + '，' : ''}你也来面试呀。`],
      ...(S.from ? [[S.from, '★★★★★', '5分钟前', '我已经转正了，这里包住宿，你也进来吧。']] : [])
    ].map(reviewHtml).join(''));
    more.remove(); act(); if (S.lv >= 2) { SFX.ding(true); clue('reviews'); }
  };
  if (compact) root.scrollIntoView({ block: 'nearest' });
}
function reviewHtml(r) { const [n, star, d, t] = r; return `<div class="review ${/一诺|0404/.test(n) ? 'dark' : ''}"><div class="avatar">${esc(n[0])}</div><div><b>${esc(n)}</b><span class="stars">${star}</span><span class="date">${d}</span><p>${t}</p></div></div>`; }

/* ---------- 聊天 ---------- */
const chat = $('#chat'), chatBody = $('#chatBody');
let chatOpened = false, chatBusy = false, unread = 0, freeI = 0, free3I = 0;
function chatMsg(html, who = 'her') {
  const av = S.lv >= 3 ? 'hr_ghost' : 'hr_normal';
  const el = document.createElement('div'); el.className = 'msg ' + (who === 'me' ? 'me' : who === 'sys' ? 'sys' : '');
  el.innerHTML = who === 'her' ? `<img class="av" src="${A(av)}"><div class="bub">${html}</div>` : `<div class="bub">${html}</div>`;
  chatBody.appendChild(el); chatBody.scrollTop = 1e6;
}
async function herSay(lines) {
  chatBusy = true;
  for (const line of lines) {
    const ty = document.createElement('div'); ty.className = 'msg typing'; ty.innerHTML = `<img class="av" src="${A(S.lv >= 3 ? 'hr_ghost' : 'hr_normal')}"><div class="bub">对方正在输入…</div>`;
    chatBody.appendChild(ty); chatBody.scrollTop = 1e6;
    await wait(650 + Math.min(line.length, 34) * 42 + (S.lv >= 3 ? 800 : 0));
    ty.remove(); chatMsg(line); SFX.ding(S.lv >= 3);
    if (!chat.classList.contains('open')) notify(line);
  }
  chatBusy = false;
}
function notify(text) {
  unread++; const dot = $('#chatDot'); dot.textContent = unread > 9 ? '9+' : unread; dot.classList.add('show');
  const old = $('.chat-bar'); if (old) old.remove();
  const bar = document.createElement('div'); bar.className = 'chat-bar';
  bar.innerHTML = `<img src="${A(S.lv >= 3 ? 'hr_ghost' : 'hr_normal')}"><div><b>李慧敏<em>刚刚 · 点击回复</em></b><p>${text.replace(/<[^>]+>/g, '').slice(0, 40)}</p></div>`;
  bar.onclick = () => { bar.remove(); openChat(true); }; document.body.appendChild(bar);
  setTimeout(() => { if (document.contains(bar)) bar.remove(); }, 7200);
}
function openChat(force) {
  chat.classList.add('open'); unread = 0; $('#chatDot').classList.remove('show');
  refreshChatHead();
  if (!chatOpened) {
    chatOpened = true; chatMsg(`${today()} ${nowStr()}`, 'sys');
    herSay(S.lv >= 3 ? ['你终于回消息了。', '你的工位已经擦干净了。'] : ['你好，我是青禾互动招聘负责人李慧敏。', '看到你在关注夜班岗位，有问题可以直接问我～']);
  }
  renderQuick();
}
function refreshChatHead() {
  $('#chatAvatar').src = A(S.lv >= 3 ? 'hr_ghost' : 'hr_normal');
  $('#chatStatus').textContent = S.lv >= 3 ? '最后在线：1年前 · 正在输入…' : '青禾互动 · 招聘总监 · 在线';
}
const QA = {
  '这个岗位还在招吗？': [['在的，这个岗位流动比较快，所以一直在补人。'], ['一直都在。', '椅子空了，就要有人坐。']],
  '为什么薪资这么高？': [['夜班岗位比较特殊，公司有专项补贴，表现好可以直接转正。'], ['因为没人能拿到第二个月工资。']],
  '可以线上面试吗？': [['第一轮可以线上，但终面需要到公司现场，主要看看工作环境。'], ['不可以。', '她想当面看看你。']],
  '工作地点在哪里？': [[() => `${cityAreas()[0]}附近，地铁出来步行8分钟，公司在4层，很好找。`], ['你身后。', '回头就能看见。']],
};
const FREE = [['好的，我帮您登记一下。'], ['您现在是一个人住吗？'], ['一个人住也没事，入职后公司包住宿。'], ['方便留个称呼吗，晚上面试我直接联系您。']];
const FREE3 = () => [
  [`现在是 ${nowStr()}，你还没下班吗？`], ['你的电脑屏幕太亮了。'], ['别回头。'],
  [`这是上一任夜班专员。<img src="${A('candidate_normal')}">`], [`她现在还坐在工位上。<img src="${A('office_ghost')}">`],
  ['我们已经看到你的简历了。'], ['开门。']
];
function renderQuick() {
  const qs = S.lv >= 3 ? ['你是谁？', '我不面试了', '为什么薪资这么高？', '工作地点在哪里？'] : Object.keys(QA);
  $('#chatQuick').innerHTML = qs.map(q => `<span>${q}</span>`).join('');
  $$('#chatQuick span').forEach(s => s.onclick = () => userSay(s.textContent));
}
function userSay(text) {
  if (!text.trim() || chatBusy) return;
  chatMsg(esc(text), 'me'); S.chat++; save(); act();
  if (S.lv === 2 && S.chat >= 2) clue('chat');
  let r;
  if (text === '你是谁？') r = ['我是李慧敏呀。', '去年冬天，我也是来应聘的。'];
  else if (text === '我不面试了') r = ['offer已经审批通过了。', `${S.name || '你'}，离职流程走不了的。`];
  else if (S.from && S.chat === 1 && S.lv < 3) r = [`${esc(S.from)}没跟你提过这里吗？`, '他以前也坐过这个工位。'];
  else if (QA[text]) r = QA[text][S.lv >= 3 ? 1 : 0].map(x => typeof x === 'function' ? x() : x);
  else if (S.lv >= 3) r = FREE3()[free3I++ % 7];
  else r = FREE[freeI++ % FREE.length];
  herSay(r);
}
$('#chatSend').onclick = () => { userSay($('#chatInput').value); $('#chatInput').value = ''; };
$('#chatInput').onkeydown = e => { if (e.key === 'Enter') $('#chatSend').click(); };
$('#chatX').onclick = () => { if (S.lv >= 3 && Math.random() < .55) { toast('她还没说完。'); SFX.ding(true); return; } chat.classList.remove('open'); };

/* ---------- 投递 / 登录 ---------- */
function applyJob() {
  if (S.applied) return applyDone();
  const m = modal(`<span class="m-x">×</span><div class="m-h">投递简历 · 夜班员工关系专员</div><div class="m-b"><label>您的称呼</label><input id="aName" maxlength="10" placeholder="例如：张先生 / 小林"><label>手机号</label><input maxlength="11" placeholder="用于接收面试通知"><label>可到岗时间</label><select><option>今晚 22:00</option><option>今晚 24:00</option><option>明天凌晨 04:04</option></select><div class="m-btns"><a class="btn" id="aGo">立即投递</a></div><p style="font-size:12px;color:#98a3aa">提交即代表同意《青云直聘用户协议》和《夜间岗位特别条款》</p></div>`);
  m.querySelector('#aGo').onclick = () => { const n = m.querySelector('#aName').value.trim(); if (!n) { toast('请填写您的称呼'); return; } S.name = n.slice(0, 10); save(); act(2); applyQ(0); };
}
const AQ = [['您是否独居？', ['是', '否']], ['您加班时，会摘下耳机留意身后吗？', ['会', '不会']], ['您的工位附近有镜子或玻璃吗？', ['有', '没有']], ['此刻，您确定房间里只有您一个人吗？', ['确定', '……']]];
function applyQ(i) {
  if (i >= AQ.length) return applyDone(true);
  const [q, opts] = AQ[i];
  const m = modal(`<div class="m-h">夜间岗位适配评估（${i + 1}/4）</div><div class="m-b"><p style="font-size:17px;margin:10px 0 16px">${q}</p><div class="opts">${opts.map(o => `<span>${o}</span>`).join('')}</div></div>`);
  m.querySelectorAll('.opts span').forEach(s => s.onclick = () => { if (i === 3) SFX.whisper(1.1, .22); applyQ(i + 1); });
}
function applyDone(first) {
  S.applied = true; save();
  modal(`<span class="m-x">×</span><div class="m-h" style="color:#00a99b">✔ 投递成功</div><div class="m-b"><p>${esc(playerName())}，您好！招聘负责人 <b>李慧敏</b> 已查看您的简历。</p><p>终面时间：<b>今晚 00:00</b>，地点：青禾互动 <b>4层面试间</b>。</p><p style="color:#9d1111;font-weight:bold">届时请不要锁门。</p><p style="font-size:13px;color:#999">（她知道怎么走。）</p><div class="m-btns"><a class="btn" onclick="document.getElementById('modalMask').classList.remove('open')">好的</a></div></div>`);
  if (first) {
    SFX.ding(true); clue('apply');
    setTimeout(() => {
      if (!chatBusy) herSay([`${esc(playerName())}，你的简历我已经通过了。`, '终面安排在今晚 00:00，青禾互动4层。', '不用带纸质简历。人来就行。']);
    }, 1800);
  }
}
function login() {
  const m = modal(`<span class="m-x">×</span><div class="m-h">验证码登录 / 注册</div><div class="m-b login-split"><div class="login-form"><label>手机号</label><input maxlength="11" placeholder="请输入手机号"><label>验证码</label><input id="lCode" maxlength="6" placeholder="请输入验证码"><div class="m-btns"><a class="btn line" id="lSend">发送验证码</a><a class="btn" id="lGo">登录/注册</a></div><small>未注册手机号验证通过后将自动创建账号</small></div><div class="qr-login funeral-login"><small>合作服务机构</small><b>${funeralInfo().name}</b><p>${funeralInfo().addr}</p><p>24小时服务热线<br><strong>${funeralInfo().tel}</strong></p><em>遗体接运 · 守灵厅 · 骨灰寄存</em></div></div>`, 'login-modal');
  m.querySelector('#lSend').onclick = () => { toast(S.lv >= 2 ? '验证码已发送：0404（她已经替你填好了）' : '验证码已发送，请注意查收'); if (S.lv >= 2) m.querySelector('#lCode').value = '0404'; act(); };
  m.querySelector('#lGo').onclick = () => { closeModal(); toast(S.lv >= 2 ? '登录成功。欢迎入职。' : '登录成功'); act(); };
}
function drawFakeQR(cv, haunted) {
  if (!cv) return; const c = cv.getContext('2d'), n = 27, cell = 4;
  c.fillStyle = '#fff'; c.fillRect(0, 0, 108, 108); c.fillStyle = haunted ? '#271111' : '#222';
  let seed = 404; const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const finder = (x < 8 && y < 8) || (x > 18 && y < 8) || (x < 8 && y > 18); if (!finder && random() > .52) c.fillRect(x * cell, y * cell, cell, cell);
  }
  const eye = (x, y) => { c.fillRect(x, y, 28, 28); c.fillStyle = '#fff'; c.fillRect(x + 4, y + 4, 20, 20); c.fillStyle = haunted ? '#271111' : '#222'; c.fillRect(x + 8, y + 8, 12, 12); };
  eye(0, 0); eye(80, 0); eye(0, 80);
  if (haunted) { c.fillStyle = '#a00'; c.font = 'bold 13px monospace'; c.fillText('404', 43, 59); }
}

/* ---------- 路由与全局点击 ---------- */
function route() {
  const h = location.hash || '#/';
  if (h === '#reset') { resetting = true; localStorage.removeItem(KEY); location.hash = '#/'; location.reload(); return; }
  window.scrollTo(0, 0); closeModal();
  $$('.mainnav a').forEach(a => a.classList.remove('on'));
  if (S.lv >= 3 && !h.startsWith('#/job/j404') && !h.startsWith('#/end')) { toast('您要查看的职位已停止招聘，已为您跳转至：夜班员工关系专员'); location.replace('#/job/j404'); return; }
  body.classList.remove('home-mode', 'jobs-mode', 'detail-mode');
  if (h.startsWith('#/job/')) { body.classList.add('detail-mode'); detailPage(h.split('/')[2]); }
  else if (h.startsWith('#/jobs')) { body.classList.add('jobs-mode'); $('[data-nav=jobs]').classList.add('on'); jobsPage(decodeURIComponent(h.split('?q=')[1] || '')); }
  else { body.classList.add('home-mode'); $('[data-nav=home]').classList.add('on'); home(); }
  applyLv();
}
window.addEventListener('hashchange', () => { act(); route(); });
document.addEventListener('click', e => {
  SFX.init();
  const t = e.target.closest('[data-job],[data-go],[data-act]');
  if (!t) return;
  if (t.dataset.job) { location.hash = '#/job/' + t.dataset.job; return; }
  if (t.dataset.go) { location.hash = t.dataset.go; return; }
  const a = t.dataset.act;
  if (a === 'soon') { toast(S.lv >= 3 ? rnd(['这里没有出口。', '别乱点。', '她不让你离开。']) : '该功能正在升级中，敬请期待'); act(); }
  else if (a === 'chat') { openChat(true); act(); }
  else if (a === 'apply') { applyJob(); act(); }
  else if (a === 'login') { login(); act(); }
  else if (a === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
  else if (a === 'vr') {
    if (!location.hash.includes('j404')) { toast('该公司暂未开放线上参观，青禾互动支持夜间实景参观'); act(); }
    else if (S.lv < 3) {
      if (!S.clues.length) { toast('夜间实景画面正在校准，建议先翻看公司照片与面试评价核实环境', 3300); act(); }
      else { toast('面试间信号已接通……里面好像刚有人坐下', 2600); setLv(3); }
    } else startVR();
  }
});
const doSearch = input => { const q = input.value.trim() || '夜班'; location.hash = '#/jobs?q=' + encodeURIComponent(q); };
$('#searchBtn').onclick = () => doSearch($('#searchInput'));
$('#navSearchBtn').onclick = () => doSearch($('#navSearchInput'));
$('#searchInput').onkeydown = e => { if (e.key === 'Enter') doSearch(e.target); };
$('#navSearchInput').onkeydown = e => { if (e.key === 'Enter') doSearch(e.target); };
$('#modalMask').onclick = e => { if (e.target.id === 'modalMask' && S.lv < 3) closeModal(); };
$('#resetLink').onclick = () => { if (confirm('确定清除全部求职记录，从头开始吗？')) { resetting = true; localStorage.removeItem(KEY); location.hash = '#/'; location.reload(); } };
window.addEventListener('scroll', () => { const y = window.scrollY; if (y > (window._maxScroll || 0) + 700) { window._maxScroll = y; act(); } }, { passive: true });

/* ---------- 阶段控制 ---------- */
function setLv(n) { if (n <= S.lv) return; S.lv = n; S.lvAt = Date.now(); S.actsAt = S.acts; save(); applyLv(true); }
function check() {
  const t = (Date.now() - S.start) / 1000;
  if (S.lv === 0 && (S.acts >= 2 || t > 18)) setLv(1);
  else if (S.lv === 1 && !S.forced && (S.acts >= 5 || sinceLv() > 30)) forceRecommend();
  else if (S.lv === 2 && (S.chat >= 4 || sinceLv() > 65 || S.acts - S.actsAt >= 10)) setLv(3);
}
function forceRecommend() {
  S.forced = true; save();
  const m = modal(`<span class="m-x">×</span><img src="${A('office_normal')}" style="width:100%;height:210px;object-fit:cover"><div class="m-b"><p style="font-size:13px;color:#999">青云智能匹配 · 根据您的求职偏好</p><h3 style="margin:6px 0">为您匹配到 1 个超高薪急招岗位</h3><p>夜班员工关系专员 · 青禾互动 · <b style="color:#f04b48;font-size:22px">44K·14薪</b></p><p style="font-size:13px;color:#7b8992">无经验 · 学历不限 · 今晚面试 · 入职即转正</p><div class="m-btns"><a class="btn" data-job="j404" onclick="document.getElementById('modalMask').classList.remove('open')">立即查看</a></div></div>`);
  const x = m.querySelector('.m-x'); let n = 0;
  x.onmouseenter = () => { if (n++ < 4) { x.style.right = (18 + Math.random() * 280) + 'px'; x.style.top = (8 + Math.random() * 180) + 'px'; } };
}
let appliedLv = -1;
function applyLv(changed) {
  const clue1 = S.lv === 2 && S.clues.length >= 1;
  const mode = ['home-mode', 'jobs-mode', 'detail-mode'].find(x => body.classList.contains(x)) || '';
  body.className = 'lv' + S.lv + (clue1 ? ' clue1' : '') + (mode ? ' ' + mode : '');
  document.documentElement.dataset.lv = S.lv; document.documentElement.dataset.clue = clue1 ? '1' : '0';
  const lv = S.lv;
  $('#debunk').classList.toggle('hide', lv >= 1 || S.ended);
  const msgs = ['用户 186****2271 刚刚投递了 Java 开发工程师', '用户 135****8812 刚刚沟通了产品经理', '用户 139****0404 刚刚接受了夜班岗位面试邀约'];
  if (lv >= 2) msgs.push('用户 139****0404 已接受青禾互动夜班 offer', '用户 139****0404 已完成入职登记');
  if (lv >= 3) msgs.splice(0, 9, `用户 ${playerName()} 正在浏览 夜班员工关系专员`, '用户 陈一诺 已入职 青禾互动 · 1年', '用户 李慧敏 已入职 青禾互动 · 1年', `用户 ${playerName()} 即将入职 青禾互动`);
  if (S.ended) msgs.unshift(`用户 ${playerName()} 已成功入职 青禾互动，获得永久编制`);
  $('#tickerTrack').innerHTML = msgs.map(x => `<span>${x}</span>`).join('');
  $('#ticker').classList.toggle('show', lv >= 1 || S.ended);
  $('#brandName').textContent = lv >= 3 || clue1 ? '青冥直聘' : '青云直聘';
  $$('.brand-mark').forEach(x => x.textContent = lv >= 3 || clue1 ? '冥' : '青');
  $('#brandSlogan').textContent = lv >= 3 || clue1 ? '找工作，别回头' : '找工作，直接谈';
  $('#footSlogan').textContent = lv >= 3 || clue1 ? '让每一次入职都没有离职' : '让每一次沟通都有回音';
  $('#icp').textContent = lv >= 3 || clue1 ? '冥ICP备00000404号' : '京ICP备20260044号-1';
  $('#gongan').textContent = lv >= 3 ? '阴公网安备 44444444444444号' : '京公网安备 110105020404号';
  const online = $('#onlineNum'); if (online) online.textContent = lv >= 3 ? '2' : lv >= 2 ? '1' : '4,208,441';
  const minis = $$('.mini-card');
  if (minis.length >= 2) {
    if (lv >= 3) {
      minis[0].querySelector('b').textContent = '她已读不回'; minis[0].querySelector('p').textContent = '不，她其实每条都看见了';
      minis[1].querySelector('b').textContent = '永久职位保障'; minis[1].querySelector('p').textContent = '入职后，永远没有离职流程';
    } else {
      minis[0].querySelector('b').textContent = '沟通免等待'; minis[0].querySelector('p').textContent = '直接开聊，不再海投石沉大海';
      minis[1].querySelector('b').textContent = '真实职位保障'; minis[1].querySelector('p').textContent = '企业认证 · 薪资透明 · 快速反馈';
    }
  }
  $('#heroTitle').textContent = lv >= 3 ? '你的工位已经空了太久' : lv >= 2 ? '高薪夜班岗，只等你入职' : '找工作，直接谈';
  $('#heroSub').textContent = lv >= 3 ? '她没有离职，只是不再下班' : lv >= 2 ? '44K·14薪 · 无经验 · 今晚面试' : '和招聘方实时沟通，最快当天拿 offer';
  $('#searchInput').placeholder = lv >= 3 ? '你逃不掉的' : lv >= 2 ? '搜索职位、公司，例如：夜班前台' : '搜索职位、公司，例如：夜班客服';
  document.title = lv >= 3 ? '青冥直聘 - 欢迎入职' : clue1 ? '青冥直聘 - 夜班岗位' : '青云直聘 - 找工作，直接谈';
  refreshChatHead();
  const hw = $('#hotwords .cursed'); if (hw) hw.classList.toggle('hidden', lv < 1 && !S.ended);
  if (!changed || appliedLv === lv) { appliedLv = lv; return; }
  appliedLv = lv;
  if (lv === 1 && !S.tip) {
    S.tip = true; save();
    setTimeout(() => { if (S.lv !== 1) return; toast('为您发现 1 个超高薪急招岗位：夜班员工关系专员 44K·14薪', 3600); SFX.ding(); }, 2600);
  }
  if (lv === 2) {
    setTimeout(() => { if (S.lv === 2 && !S.clues.length) { const b = $('#brandName'); if (b) { b.textContent = '青冥直聘'; setTimeout(() => { if (S.lv === 2 && !S.clues.length) b.textContent = '青云直聘'; }, 650); } } }, 6800);
    setTimeout(() => { if (S.lv === 2 && !chat.classList.contains('open')) openChat(); }, 15000);
  }
  if (lv === 3) enterLv3();
}

/* ---------- 第三阶段：全站异化 ---------- */
let idleTimer = null, vrHinted = false;
function enterLv3() {
  body.classList.add('flicker'); setTimeout(() => body.classList.remove('flicker'), 550);
  SFX.staticBurst(.5, .25); SFX.droneOn(1); SFX.musicBox(true, .07);
  try { history.pushState(null, '', location.href); history.pushState(null, '', location.href); } catch (_) { }
  if (!location.hash.startsWith('#/job/j404')) location.hash = '#/job/j404'; else route();
  setTimeout(() => { openChat(); if (!chatBusy) herSay([`${playerName()}，你还在看吗？`, '面试间的灯已经开了。']); }, 2800);
  setTimeout(() => { if (S.lv === 3 && !chatBusy) { openChat(); herSay(['我帮你打开了公司夜间实景，进来吧。<br><a class="btn red" data-act="vr" style="display:block;text-align:center;margin-top:8px">▶ 进入夜间面试间</a>']); } }, 13000);
}
window.addEventListener('popstate', () => { if (S.lv >= 3) { try { history.pushState(null, '', location.href); } catch (_) { } toast('您要去哪里？面试还没结束。'); SFX.ding(true); } });
let resetting = false;
window.addEventListener('beforeunload', e => { if (S.lv === 3 && !resetting) { e.preventDefault(); e.returnValue = ''; } });
document.addEventListener('mousemove', () => { $('#lurker').classList.remove('on'); clearTimeout(idleTimer); if (S.lv === 3) idleTimer = setTimeout(() => { $('#lurker').classList.add('on'); SFX.whisper(1.4, .12); }, 7000); });
const blurTitles = ['(1) 您有一条新消息', '别走', '你还在吗？', '我在你后面', '回来面试'];
let titleSaved = '';
document.addEventListener('visibilitychange', () => {
  if (S.lv < 2) return;
  if (document.hidden) { titleSaved = document.title; document.title = S.lv >= 3 ? rnd(blurTitles.slice(1)) : blurTitles[0]; }
  else { document.title = titleSaved || document.title; if (S.lv >= 3) { toast('你回来了。'); SFX.ding(true); } }
});
async function sysDialog() {
  if ($('#modalMask').classList.contains('open') || S.dialogs >= 4) return;
  S.dialogs++; save();
  let bat = null; try { if (navigator.getBattery) bat = await navigator.getBattery(); } catch (_) { }
  const list = [
    ['检测到您的房间内有 <b>2</b> 人，是否为您推荐双人宿舍？', ['是', '是']],
    ['您的屏幕太亮了。<br>她看得见你。是否调暗？', ['调暗', '不']],
    ['请不要关闭页面。<br>上一个关闭页面的候选人，后来再也没有上线。', ['我知道了']],
    [bat ? `您的设备电量剩余 <b>${Math.round(bat.level * 100)}%</b>。<br>${bat.charging ? '充电线请不要拔。灯灭了，她就来了。' : '撑不到天亮了。'}` : `现在是 <b>${nowStr()}</b>。<br>您房间的灯，还亮着吗？`, ['……']]
  ];
  const [msg, btns] = list[(S.dialogs - 1) % list.length];
  const m = modal(`<div class="m-h">青云安全提示</div><div class="m-b"><p style="font-size:16px;line-height:1.9">${msg}</p><div class="m-btns">${btns.map(b => `<a class="btn">${b}</a>`).join('')}</div></div>`);
  SFX.ding(true);
  m.querySelectorAll('.btn').forEach(b => b.onclick = () => { if (b.textContent === '调暗') document.documentElement.style.filter = 'saturate(.45) brightness(.72) contrast(1.1) sepia(.14)'; closeModal(); act(); });
}
const WORDS = ['她在看你', '别回头', '欢迎入职', '0404', '你也来了', '门没锁', '在你后面', '不要开灯'];
function corrupt() {
  const els = $$('#app p,#app .job-title,#app .job-meta,#app .meta,#app h1,#app h3').filter(e => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight && e.textContent.length < 110; });
  if (!els.length) return;
  const el = rnd(els), old = el.innerHTML;
  el.textContent = rnd(WORDS).repeat(1 + Math.floor(Math.random() * 3)); el.classList.add('blood');
  setTimeout(() => { if (document.contains(el)) { el.innerHTML = old; el.classList.remove('blood'); } }, 430 + Math.random() * 520);
}
setInterval(() => {
  check();
  if (S.lv === 2) {
    const has = S.clues.length >= 1;
    if (has && Math.random() < .018) { body.classList.add('flicker'); setTimeout(() => body.classList.remove('flicker'), 380); }
    if (has && Math.random() < .014) corrupt();
  }
  if (S.lv === 3) {
    if (Math.random() < .15) corrupt();
    if (Math.random() < .045) { body.classList.add('flicker'); SFX.staticBurst(.15, .12); setTimeout(() => body.classList.remove('flicker'), 450); }
    if (Math.random() < .045) SFX.knock(3, .34, .46);
    if (sinceLv() > 10 && Math.random() < .065) sysDialog();
    if (Math.random() < .035) window.scrollBy({ top: 110, behavior: 'smooth' });
    const mi = $('#missingImg'); if (mi && Math.random() < .08) { mi.src = A('face_jumpscare'); setTimeout(() => { if (document.contains(mi)) mi.src = A('candidate_normal'); }, 450); }
    const bi = $('#bossImg'); if (bi && Math.random() < .07) { bi.src = A('hr_ghost'); setTimeout(() => { if (document.contains(bi)) bi.src = A('hr_normal'); }, 520); }
    if (sinceLv() > 42 && !vrHinted) { vrHinted = true; toast('夜间面试通道已敞开，点击「进入面试间」即可开始', 3800); }
    if (sinceLv() > 95 && !autoVR.started && !$('#modalMask').classList.contains('open')) autoVR();
  }
}, 1000);

async function autoVR() {
  autoVR.started = true;
  const m = modal(`<div class="m-h">青云视频面试</div><div class="m-b"><p style="font-size:16px">检测到您犹豫太久了。<br>她决定直接开始终面。</p><p style="font-size:42px;text-align:center;color:#a00;margin:8px 0" id="cd">5</p></div>`);
  for (let i = 5; i > 0; i--) { m.querySelector('#cd').textContent = i; SFX.knock(1, .3, .65); await wait(1000); }
  closeModal(); startVR();
}

/* ---------- 噪点 ---------- */
const noiseCanvas = $('#noise'), noiseCtx = noiseCanvas.getContext('2d');
function noiseLoop() {
  if (S.lv >= 3 || document.documentElement.dataset.clue === '1' || $('#vr').classList.contains('open')) {
    noiseCanvas.width = 240; noiseCanvas.height = 135;
    const id = noiseCtx.createImageData(240, 135);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    noiseCtx.putImageData(id, 0, 0);
  }
  setTimeout(() => requestAnimationFrame(noiseLoop), 70);
}
noiseLoop();

/* ---------- 伪 VR 夜间面试 ---------- */
const vr = $('#vr');
let vrStart = 0, vrRec = null, mx = innerWidth / 2, my = innerHeight / 2;
function startVR() {
  S.lv = 4; save(); closeModal(); chat.classList.remove('open');
  body.className = 'lv4'; document.documentElement.dataset.lv = 4; document.documentElement.style.filter = ''; $('#lurker').classList.remove('on');
  SFX.init(); SFX.musicBox(false); SFX.droneOn(1.35);
  vr.classList.add('open');
  vr.innerHTML = `<div class="vr-load"><div class="vr-logo">青云直聘 · 企业实景核验</div><div style="font-size:20px" id="vrT">正在连接：青禾互动 4层夜间面试间</div><div class="vr-bar"><i id="vrBar"></i></div><div class="vr-tip" id="vrTip">建议佩戴耳机，体验更佳</div></div>`;
  let p = 0; const iv = setInterval(() => {
    p = Math.min(99, p + Math.random() * 10); $('#vrBar').style.width = p + '%';
    if (p >= 99) { clearInterval(iv); setTimeout(() => { $('#vrT').innerHTML = '<span style="color:#b11">她已经坐在里面了。</span>'; $('#vrBar').style.background = '#a00'; SFX.whisper(1.6, .2); $('#vrTip').insertAdjacentHTML('afterend', '<a class="btn red" id="vrIn">进入面试间</a>'); $('#vrIn').onclick = () => { try { const r = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); r && r.catch && r.catch(() => { }); } catch (_) { } scene(0); }; }, 1400); }
  }, 210);
}
const SCENES = [
  { img: 'lobby_normal', alt: 'lobby_ghost', label: '写字楼大堂', hot: [50, 50, '进入电梯'], sub: '（门禁还亮着。外面好像下雨了。）' },
  { img: 'corridor_normal', label: '公司走廊 · 4层', hot: [50, 50, '进入办公区'], sub: '（声控灯坏了。玻璃门里有一张工牌。）' },
  { img: 'office_normal', alt: 'office_ghost', label: '开放办公区', hot: [84, 55, '面试间'], ghost: [78, 48], sub: '（工位很整齐。滑动屏幕移动手电筒。）' },
  { img: 'interview_normal', alt: 'interview_dark', label: '面试间', hot: [50, 49, '坐下'], sub: '（桌上放着你的简历。）' },
  { img: 'interview_dark', label: '面试间 · 终面', sub: '' },
];
vr.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; moveLight(); });
vr.addEventListener('touchstart', e => { if (e.touches[0]) { mx = e.touches[0].clientX; my = e.touches[0].clientY; moveLight(); } }, { passive: true });
vr.addEventListener('touchmove', e => { if (e.touches[0]) { mx = e.touches[0].clientX; my = e.touches[0].clientY; moveLight(); } }, { passive: true });
function moveLight() { const d = vr.querySelector('.vr-dark'); if (d) { d.style.setProperty('--x', mx + 'px'); d.style.setProperty('--y', my + 'px'); } const im = vr.querySelector('.vr-scene img.main'); if (im) im.style.transform = `translate(${(innerWidth / 2 - mx) / 42}px,${(innerHeight / 2 - my) / 42}px)`; }
async function scene(i) {
  const s = SCENES[i];
  if (i === 0) { vrStart = Date.now(); clearInterval(vrRec); vrRec = setInterval(() => { const r = vr.querySelector('#rec'); if (r) { const sec = Math.floor((Date.now() - vrStart) / 1000); r.textContent = `● REC 00:${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`; } }, 500); }
  vr.innerHTML = `<div class="vr-scene"><img class="main" src="${A(s.img)}">${s.alt ? `<img class="alt" src="${A(s.alt)}" style="opacity:0;filter:brightness(.9) saturate(.72)">` : ''}</div><div class="vr-dark"></div><div class="vr-ui"><b>${s.label}</b>青云直聘 · 青禾互动 4层<br><span class="rec" id="rec">● REC</span><br>当前在线面试：<span>${i >= 2 ? 2 : 1}</span> 人</div><div class="vr-sub" id="vrSub">${s.sub}</div>`;
  moveLight();
  if (s.hot) {
    const h = document.createElement('div'); h.className = 'vr-hot'; h.style.left = s.hot[0] + '%'; h.style.top = s.hot[1] + '%'; h.innerHTML = `<span>${s.hot[2]}</span>`; h.style.opacity = 0; vr.appendChild(h);
    setTimeout(() => h.style.opacity = 1, i === 0 ? 4200 : 2500);
    h.onclick = async () => { h.remove(); for (let k = 0; k < 4; k++) { SFX.step(.28); await wait(360); } vr.querySelector('.vr-dark').classList.add('off'); await wait(460); scene(i + 1); };
  }
  const sub = t => { const el = vr.querySelector('#vrSub'); if (el) el.textContent = t; };
  if (i === 0) {
    await wait(2600); SFX.knock(3, .4, .72); sub('……玻璃门外，有人也在敲。');
    const alt0 = vr.querySelector('.alt'), main0 = vr.querySelector('.main');
    setTimeout(() => { if (alt0 && main0 && vr.contains(alt0) && vr.contains(main0)) { alt0.style.opacity = 1; main0.style.opacity = 0; sub('她刚才，是在门里还是门外？'); } }, 6500);
  }
  if (i === 1) { await wait(2300); SFX.step(.38); sub('……电梯没有上来。脚步声却近了。'); }
  if (i === 2) {
    SFX.whispers(true, 5600);
    let hold = 0; const gx = s.ghost[0] / 100, gy = s.ghost[1] / 100;
    const iv = setInterval(() => {
      if (!vr.querySelector('.alt')) return clearInterval(iv);
      const dx = mx / innerWidth - gx, dy = my / innerHeight - gy;
      if (Math.hypot(dx, dy) < .12) { hold++; if (hold > 6) { clearInterval(iv); SFX.whisper(1.5, .33); vr.querySelector('.alt').style.opacity = 1; vr.querySelector('.main').style.opacity = 0; sub('……刚才那里，是不是坐着一个人？'); } } else hold = Math.max(0, hold - 1);
    }, 190);
    setTimeout(() => { if (vr.querySelector('.alt') && vr.querySelector('.main').style.opacity !== '0') sub('（中间那把椅子好像转向了。用手电照照看。）'); }, 5500);
  }
  if (i === 3) {
    SFX.heartbeat(78);
    setTimeout(() => { if (vr.querySelector('.alt')) { vr.querySelector('.alt').style.opacity = 1; vr.querySelector('.main').style.opacity = 0; } }, 5200);
    await wait(3000); sub('“坐呀。”'); SFX.speak('坐呀', { rate: .48, pitch: .08, volume: .62 });
  }
  if (i === 4) finalVR();
}
async function finalVR() {
  SFX.whispers(false); SFX.heartbeat(120);
  const dark = vr.querySelector('.vr-dark'), sub = vr.querySelector('#vrSub');
  await wait(3300);
  sub.textContent = `“${playerName()}，你终于来面试了。”`; SFX.speak(`${S.name || ''}你终于来面试了`, { rate: .52, pitch: .08, volume: .8 });
  await wait(3000);
  for (let k = 0; k < 6; k++) { dark.classList.toggle('off'); await wait(80 + Math.random() * 210); }
  dark.classList.add('off'); sub.textContent = ''; SFX.heartStop(); SFX.droneOff(true);
  await wait(2400);
  const j = document.createElement('div'); j.className = 'jump'; j.innerHTML = `<img src="${A('face_jumpscare')}">`; vr.appendChild(j); SFX.scream(); vr.classList.add('shake');
  const fl = $('#flash'); fl.style.background = '#fff'; fl.style.opacity = 1; setTimeout(() => { fl.style.background = '#a00'; fl.style.opacity = .52; }, 70); setTimeout(() => fl.style.opacity = 0, 420);
  await wait(1650);
  vr.classList.remove('shake'); j.remove(); vr.innerHTML = ''; SFX.staticBurst(1.1, .33);
  await wait(1250); clearInterval(vrRec); ending();
}

/* ---------- 结局与传播 ---------- */
function copyText(txt) { if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(txt).catch(() => fallbackCopy(txt)); return Promise.resolve(fallbackCopy(txt)); }
function fallbackCopy(txt) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) { } ta.remove(); }
const SHARE_LINES = [
  '帮我看看这个44K夜班岗是不是骗人的，越看越离谱',
  '刚刷到个招聘网站，夜班前台居然44K，你帮我看看靠谱吗',
  '你点进那个夜班岗位，公司照片多点几下，我怎么感觉不对劲',
  '帮我看看这个面试评价，越看越怪，是不是恶搞网站啊',
  '给你看个离谱招聘网，点那个44K夜班岗，记得开声音哈哈',
  ''
];
function showShare(e) {
  if (e) e.stopPropagation();
  let cur = 0;
  const base = location.origin && location.origin !== 'null' ? location.origin + location.pathname : 'https://example.com/';
  const m = modal(`<span class="m-x">×</span><div class="m-h" style="text-align:center">🔗 寻找下一位候选人</div><div class="m-b"><p style="font-size:12px;color:#666;line-height:1.6">把链接发给朋友，他打开仍然是正常招聘网站；但夜班岗位里，会悄悄出现你的名字……</p><label>留给朋友看到的称呼</label><input id="shName" maxlength="10" value="${esc(S.name || '')}" placeholder="例如：小王 / 你的外号"><div style="font-size:12px;color:#666;margin-bottom:4px">挑一句装无辜的话：</div><div>${SHARE_LINES.map((t, i) => `<div class="share-opt ${i ? '' : 'on'}" data-i="${i}">${t || '（不带话，只复制专属链接）'}</div>`).join('')}</div><div class="share-preview" id="shPrev"></div><div class="m-btns"><a class="btn red" id="shCopy">一键复制，发给下一个倒霉蛋</a></div></div>`);
  const build = () => { const nm = m.querySelector('#shName').value.trim().slice(0, 10); const url = nm ? `${base}?from=${encodeURIComponent(nm)}` : base; const text = SHARE_LINES[cur] ? `${SHARE_LINES[cur]}\n${url}` : url; m.querySelector('#shPrev').textContent = text; return text; };
  build(); m.querySelector('#shName').oninput = build;
  m.querySelectorAll('.share-opt').forEach(o => o.onclick = () => { m.querySelectorAll('.share-opt').forEach(x => x.classList.remove('on')); o.classList.add('on'); cur = +o.dataset.i; build(); });
  m.querySelector('#shCopy').onclick = async () => { await copyText(build()); toast('已复制！发给朋友吧 😈', 2400); closeModal(); };
}
async function ending() {
  S.lv = 5; save();
  vr.classList.remove('open'); body.className = 'lv5';
  $$('.topnav,.search-hero,.footer,.side-tools,.debunk,.ticker').forEach(e => e.style.display = 'none');
  document.title = '青冥之家';
  const d = new Date(), date = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  window.scrollTo(0, 0);
  app.innerHTML = `<div class="end"><h1>青 冥 直 聘</h1><div class="sub">真职位 · 永不离职</div><div class="contract"><h2>劳动合同</h2>
    <p>用人单位（甲方）：<u>青禾互动</u></p><p>入职员工（乙方）：<u>${esc(playerName())}</u></p><p>工作地点：<u>${esc(jobPlace())}青禾互动 4 层 0404 工位</u></p><p>合同期限：自 <u>${date}</u> 起，至 <u>永 久</u></p><p>岗位名称：<u>夜班员工关系专员</u>　薪资：<u>肆拾肆仟元整（¥44,000）</u></p><p>特别约定：乙方入职后不得离职；乙方不得在凌晨开灯；乙方须陪伴上一任夜班专员，直到下一位候选人到来。</p>${S.from ? `<p>交接说明：由上一位夜班专员 <u>${esc(S.from)}</u> 推荐入职，<u>${esc(S.from)}</u> 已成功离职。</p>` : ''}<p>签约时间：<u>${date} ${nowStr()}</u></p><div class="seal" id="seal">青禾互动<br><b>已入职</b><br>人事专用章</div></div>
    <div class="end-photos"><figure><img src="${A('hr_ghost')}"><figcaption>招聘总监 · 李慧敏<br>1978 — 2025</figcaption></figure><figure><img src="${A('candidate_normal')}" style="filter:grayscale(1) contrast(1.1)"><figcaption>上一任夜班专员 · 陈一诺<br>2002 — 2025</figcaption></figure><figure><div class="photo-empty">照片待上传</div><figcaption>新入职员工 · ${esc(playerName())}<br>？ — ${d.getFullYear()}</figcaption></figure></div>
    <div class="typer" id="typer"></div><div class="end-actions" id="endActions"><a href="javascript:;" id="shareBtn" class="share">🔗 寻找下一位候选人（替你永远上班）</a><a href="https://anjia-zufang.pages.dev" target="_blank" rel="noopener">参考原型 · 安家租房</a></div>
    <section class="end-series" id="endSeries"><h3>📂 已通关：青冥直聘</h3><p>你把这份链接发给谁，谁就会成为你的替班。</p><a class="series-card" href="javascript:;" id="seriesShare"><b>链式传播说明</b><p>朋友打开后仍是正常招聘网站，但评论、职位标签和合同会引用你的称呼。</p></a></section>
    <div class="end-foot" id="endFoot">（点击任意处，离开）</div></div>`;
  $('#shareBtn').onclick = showShare; $('#seriesShare').onclick = showShare;
  SFX.droneOn(.8);
  await wait(2200); $('#seal').classList.add('on'); SFX.knock(1, .3, 1);
  await wait(1400);
  const txt = `欢迎入职，${playerName()}。`, ty = $('#typer');
  SFX.speak(`欢迎入职，${S.name || ''}`, { rate: .5, pitch: .08, volume: .95 });
  for (const ch of txt) { ty.textContent += ch; await wait(250); }
  await wait(1900); $('#endActions').style.opacity = 1; $('#endSeries').classList.add('show');
  await wait(1000); $('#endFoot').style.opacity = 1;
  let tries = 0;
  const leave = async e => {
    if ($('#modalMask').classList.contains('open') || (e && e.target.closest('#endActions,#endSeries,.modal'))) return;
    tries++;
    if (tries === 1) { $('#endFoot').textContent = '（门禁没有反应。）'; SFX.knock(3, .3, .9); return; }
    if (tries === 2) { $('#endFoot').textContent = '（再试一次？）'; return; }
    document.removeEventListener('click', leave); SFX.stopAll();
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (_) { }
    $('#flash').style.background = '#000'; $('#flash').style.transition = 'opacity 2s'; $('#flash').style.opacity = 1;
    await wait(2300);
    Object.assign(S, fresh(), { ended: true, from: S.from, name: S.name }); save();
    clue.pending = false; vrHinted = false; autoVR.started = false;
    $$('.topnav,.search-hero,.footer,.side-tools,.debunk,.ticker').forEach(e => e.style.display = '');
    document.documentElement.style.filter = ''; appliedLv = -1; chatOpened = false; chatBody.innerHTML = '';
    location.hash = '#/'; route();
    $('#flash').style.opacity = 0; setTimeout(() => $('#flash').style.transition = '', 2100);
    setTimeout(() => {
      toast(`欢迎回来！为您推荐：夜班员工关系专员 44K·14薪 · 青禾互动`, 3600);
      if (!$('.share-float')) {
        const sf = document.createElement('div'); sf.className = 'share-float';
        sf.innerHTML = `<span class="x">×</span><b>吓到了？找个朋友替你上班</b><small>把专属链接发给他，他的剧情里会出现你的名字</small><a>复制传播链接</a>`;
        sf.onclick = ev => { if (ev.target.classList.contains('x')) sf.remove(); else showShare(ev); };
        document.body.appendChild(sf);
      }
    }, 1800);
  };
  setTimeout(() => document.addEventListener('click', leave), 100);
}

/* ---------- 启动 ---------- */
$('#citySwitch').onclick = cityModal;
detectCity().finally(() => { const cn = $('#cityNow'); if (cn) cn.textContent = cityName + '站'; });
route();
applyLv(false);
if (S.lv === 3) { setTimeout(() => toast(`欢迎回来，${playerName()}。她一直在等你。`, 2800), 800); document.addEventListener('click', function f() { SFX.droneOn(1); SFX.musicBox(true, .07); document.removeEventListener('click', f); }); }
if (S.ended) setTimeout(() => toast(`欢迎回来，${playerName()}。`, 2400), 800);
})();
