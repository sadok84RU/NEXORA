'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const cfg = window.NEXORA, release = window.NEXORA_RELEASE || {};
  const name = cfg.name, author = cfg.author;
  const repo = /^[a-z0-9][a-z0-9-]*$/i.test(cfg.owner) && /^[a-z0-9_-][a-z0-9_.-]*$/i.test(cfg.repository)
    ? `https://github.com/${cfg.owner}/${cfg.repository}` : '';
  const releases = repo && `${repo}/releases`;
  const originOK = repo && (!cfg.github || cfg.github === repo) && (!cfg.releases || cfg.releases === releases);
  const published = originOK && release.owner === cfg.owner && release.repository === cfg.repository &&
    release.channel === 'stable' && /^\d{4}-\d\d-\d\d$/.test(cfg.publishedDate) && /^[A-F0-9]{64}$/.test(release.sha256);
  const link = published ? `${releases}/latest/download/NEXORA-Portable-x64.zip` : '';
  let en = new URLSearchParams(location.search).get('lang')==='en', autoID = 0, selected = 0;
  const tr = (ru,eng) => en ? eng : ru;
  const add = (parent,tag,label) => {
    const node = document.createElement(tag);
    if(label) node.textContent = label;
    parent.append(node);
    return node;
  };
  const safe = (url,hosts) => {
    try {
      const u = new URL(url);
      return u.protocol === 'https:' && !u.username && !u.password && !u.port && hosts.includes(u.hostname) ? u.href : '';
    } catch {return '';}
  };
  const ext = (node,url) => {
    if(!url)return;
    node.href = url; node.hidden = false; node.rel = 'noopener noreferrer';
  };
  const menu = $('#menu'), nav = $('#nav');
  function showMenu(visible){
    nav.classList.toggle('open',visible);
    menu.setAttribute('aria-expanded',String(visible));
  }
  menu.onclick = () => showMenu(!nav.classList.contains('open'));
  nav.onclick = () => showMenu(false);
  document.onkeydown = e => { if(e.key==='Escape')showMenu(false); };
  function onScroll(){
    $('#top').hidden = scrollY < 650;
    const items = all('nav a');
    const active = items.filter(a=>$(a.hash).getBoundingClientRect().top<=120).pop();
    items.forEach(a=>a.classList.toggle('active',a===active));
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
  for(let i=0;i<42;i++){
    const beam = add($('.beams'),'i');
    beam.style.cssText = `top:${(i*31.7)%100}%;left:${(i*33.1)%96}%;width:${i%3?5+i%23:0.25}%;color:${i%2?'#965aff':'#3ccfff'}`;
  }
  const themes = [
    ['NEXORA Signature','#925cff','#35cdff','#262938','#ffffff','.55em','#74758a'],
    ['Arctic','#318de2','#63cbff','#d9e7fa','#243253','.55em','#b5c8dc'],
    ['Sakura','#ff679f','#ef90d8','#ffedf5','#592e4e','.94em','#dba1b9'],
    ['Crimson','#ff294a','#ff704f','#231c26','#fff4fa','.2em','#8c4756'],
    ['Toxic','#83dc13','#b2ff46','#121907','#efffd6','.16em','#637946'],
    ['Midnight','#837dff','#585aff','#10111a','#ebecff','.32em','#363951']
  ];
  const demo = $('#demo'), theme = $('#theme'), auto = $('#auto');
  const clone = $('.device').cloneNode(true);
  clone.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
  $('#stylePreview').append(clone);
  function select(index){
    theme.selectedIndex = index;
    const [title,...values] = themes[index];
    for (const root of [$('.console'),$('.sample')]) {
      ['--a','--b','--face','--ink','--radius','--edge'].forEach((key,i)=>root.style.setProperty(key,values[i]));
      root.dataset.style = title;
    }
    $('#styleName').textContent = title;
    all('#swatches button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }
  themes.forEach(([title,a,b],i)=>{
    theme.add(new Option(title,String(i)));
    const swatch = add($('#swatches'),'button');
    swatch.title = title; swatch.setAttribute('aria-label',title);
    swatch.style.background = `linear-gradient(130deg,${a},${b})`;
    swatch.onclick = () => select(i);
  });
  select(0);
  theme.onchange = () => select(theme.selectedIndex);
  const nodes = all('#demo [data-key]');
  const held = new Map();
  let wheelTimer;
  function draw(){
    const pressed = new Set(held.values());
    nodes.forEach(el=>{el.classList.remove('preview');el.classList.toggle('on',pressed.has(el.dataset.key));});
  }
  function labelAuto(){
    auto.setAttribute('aria-pressed',String(!!autoID));
    $('#auto span').textContent = autoID ? tr('Остановить','Stop') : tr('Автодемо','Auto demo');
  }
  function clear(){
    clearInterval(autoID);clearTimeout(wheelTimer);autoID=0;
    held.clear();draw();labelAuto();
  }
  function activate(){
    demo.focus({preventScroll:true});
    demo.scrollIntoView({block:'nearest'});
    clear();
  }
  $('#try').onclick = activate;
  demo.onfocus = draw;
  demo.addEventListener('blur',clear);
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  const obs = new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting && document.activeElement===demo)demo.blur();
  });
  obs.observe(demo);
  auto.onclick = () => {
    // Указатель переводит фокус до click; сохранённое состояние кнопки задаёт действие.
    if(autoID){clear();return;}
    activate();
    const frames = [['KeyW'],['KeyW','KeyD'],['KeyD','Left'],['Space','Left'],['Shift','KeyA'],['KeyQ','Right'],['KeyR','Wheel'],[]];
    let i=0;
    const tick=()=>{held.clear();frames[i++%frames.length].forEach((k,j)=>held.set(j,k));draw();};
    tick();autoID=setInterval(tick,420);labelAuto();
  };
  auto.onpointerdown = e=>{if(autoID)e.preventDefault();};
  demo.onkeydown = e=>{
    if(e.key==='Escape'){demo.blur();return;}
    const key=e.code.replace(/^(Shift|Control)(Left|Right)$/,'$1');
    if(!nodes.some(el=>el.dataset.key===key)||e.metaKey||e.altKey)return;
    if(e.code==='Space'&&!e.ctrlKey)e.preventDefault();
    if(e.repeat)return;
    if(autoID)clear();
    held.set(e.code,key);draw();
  };
  demo.onkeyup = e=>{held.delete(e.code);draw();};
  demo.onpointerdown = e=>{
    if(autoID)clear();
    demo.focus({preventScroll:true});
    const at=e.target.closest('[data-key]')?.dataset.key;
    const key=e.button===2?'Right':e.button===1?'Wheel':at || 'Left';
    if(e.pointerType==='mouse'&&e.button===0&&at&&at!=='Right'&&at!=='Wheel')held.set('left','Left');
    if(e.isTrusted)demo.setPointerCapture(e.pointerId);
    held.set(e.pointerId,key);draw();
  };
  // Pointer events track each touch. Mouse events also cover button chords.
  demo.onmousedown = e=>{
    if(e.button===2)held.set('right','Right');
    if(e.button===0 && e.buttons===3)held.set('left','Left');
    draw();
  };
  demo.onmouseup = e=>{
    if(e.button===2)held.delete('right');
    if(e.button===0)held.delete('left');
    if(e.buttons)for(const [id,key] of held){
      if(typeof id==='number'&&((e.button===2&&key==='Right')||(e.button===0&&key!=='Right')))held.delete(id);
    }
    draw();
  };
  demo.onpointercancel = demo.onpointerup = demo.onlostpointercapture = e=>{
    held.delete(e.pointerId);
    if(e.pointerType==='mouse'){held.delete('right');held.delete('left');}
    draw();
  };
  demo.oncontextmenu = e=>e.preventDefault();
  demo.addEventListener('wheel',()=>{
    if(document.activeElement!==demo)return;
    if(autoID)clear();
    held.set('scroll','Wheel');draw();clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>{held.delete('scroll');draw();},190);
  },{passive:true});
  const shots=[
    ['home','Главная','Home'],['mouse','Галерея мышек','Mouse gallery'],['keyboard','Стили клавиатуры','Keyboard styles'],
    ['editor','Редактор раскладки','Layout editor'],['kits','Готовые комплекты','Style presets'],['profiles','Игровые профили','Game profiles'],
    ['monitor','Мониторинг','Monitoring'],['sports','Киберспорт','Competitive tools'],
    ['obs','Вывод для OBS','OBS output'],['help','Справка','Help'],['updates','Обновления','Updates'],['welcome','Первые шаги','First steps']
  ];
  function showShot(i){
    selected=i;
    const [id,ru,eng]=shots[i];
    $('#screen').src=`assets/${id}.png`;$('#screen').alt=tr(ru,eng);
    all('#gallery button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  const dialog=$('dialog');
  $('#zoom').onclick=()=>{
    $('dialog img').src=$('#screen').src;$('dialog img').alt=$('#screen').alt;dialog.showModal();
  };
  dialog.onclick=()=>dialog.close();
  const faq=[
    ['Программа действительно бесплатная?','Да, все функции доступны бесплатно. Нет рекламы, обязательной регистрации или подписки.','Is it really free?','Yes. All features are free. No ads, required accounts or subscriptions.'],
    ['Как установить NEXORA?','Распакуй архив целиком в свою папку и запусти NEXORA.exe. Отдельный установщик не нужен.','How do I install it?','Extract the entire ZIP into a writable folder and run NEXORA.exe. No installer is needed.'],
    ['Как изменить расположение клавиатуры?','Сверни настройки. Нажми Ctrl + Alt + E, перетащи группу и повтори сочетание. Сначала выключи Competitive Mode.','How do I move the keyboard?','Disable Competitive Mode, minimize settings, press Ctrl + Alt + E, drag a group, then press the shortcut again.'],
    ['Как добавить собственные клавиши?','На главной нажми «Добавить клавишу», затем нужную физическую клавишу. Нажми Esc для завершения. В редакторе измени размер и положение.','How do I add keys?','Click Add key on the home screen and press the physical key. Press Esc to finish, then move or resize it in the editor.'],
    ['Как изменить цвет и прозрачность?','Открой «Оформление → Цвета и прозрачность». Для отдельного элемента выбери его на главной или в редакторе.','How do I change colors and opacity?','Open Design → Colors and opacity. Select an individual element on the home screen or in the editor.'],
    ['Как использовать NEXORA в Roblox?','В «Киберспорте» выбери «Раскладки» и один из вариантов RIVALS. Сверни настройки. Перед включением прицела проверь правила режима и турнира.','How do I use it with Roblox?','Open Competitive → Layouts and select a RIVALS preset. Minimize settings. Check the game and tournament rules before enabling a crosshair.'],
    ['Как настроить OBS Studio?','Включи Stream Output, добавь в OBS «Захват окна» и выбери NEXORA Stream Output. Окно вывода должно оставаться открытым. Проверь тестовую запись.','How do I set up OBS Studio?','Enable Stream Output. Add Window Capture in OBS and select NEXORA Stream Output. Keep the output window open and try a recording.'],
    ['Почему оверлей не виден в игре?','Сверни настройки, проверь Ctrl + Alt + K, «Поверх других окон» и «Только для OBS». Попробуй безрамочный режим игры. Совместимость зависит от игры.','Why is the overlay missing?','Minimize settings. Check Ctrl + Alt + K, Always on top and OBS only. Try borderless mode. Compatibility depends on the game.'],
    ['Как обновить программу?','Открой «Настройки → Обновления». Для ручного обновления закрой приложение через трей, распакуй новую версию отдельно и скопируй туда Profiles.','How do I update?','Go to Settings → Updates. For manual updates, exit through the tray, extract the new version separately and copy Profiles into it.'],
    ['Как сохранить свои настройки?','Они сохраняются автоматически. В настройках есть экспорт, создание копии и восстановление. Перед переносом всей папки закрой программу.','How do I save settings?','Settings are saved automatically. Export or back them up in Settings. Exit before moving the folder.'],
    ['Как удалить приложение?','Отключи автозапуск, выйди через трей и удали папку Portable. Сохрани Profiles отдельно, если хочешь оставить настройки.','How do I uninstall?','Disable startup, exit via the tray and delete the Portable folder. Keep a copy of Profiles if needed.'],
    ['Какие данные собирает NEXORA?','Настройки, профили, рекорды тестов и включённая пользователем история сессий хранятся локально. Журнала нажатий и телеметрии нет.','What data is collected?','Settings, profiles, test records and optional session summaries stay on your PC. There is no keystroke log or telemetry.'],
    ['Как сообщить об ошибке?','В разделе «Наше сообщество» выбери «Сообщить об ошибке». Укажи версию Windows и шаги для повторения. Не прикладывай личные данные.','How do I report a bug?','Choose Report a bug in Our community. Include your Windows version and steps to reproduce. Remove personal data.']
  ];
  const channels=[
    ['Telegram','Новости и обновления','News and updates',safe(cfg.telegram,['t.me']),'M2 11 22 3l-4 18-7-5-4 3 1-5 10-8-12 7z'],
    ['Telegram Chat','Вопросы и обсуждение','Questions and discussion',safe(cfg.telegramChat,['t.me']),'M2 11 22 3l-4 18-7-5-4 3 1-5 10-8-12 7z'],
    ['Discord','Общение и обратная связь','Chat and feedback',safe(cfg.discord,['discord.gg','discord.com']),'M5 5 9 4l1 2h4l1-2 4 1q4 6 4 13l-6 3-1-2 2-1q-6 2-12 0l2 1-1 2-6-3Q1 11 5 5m3 6a2 2.4 0 1 0 .1 0m8 0a2 2.4 0 1 0 .1 0'],
    ['GitHub','Официальные версии и ошибки','Releases and issues',originOK?repo:'','M12 1a11 11 0 0 0-3.5 21.4v-3Q3 20 3 15l2 1q1 2 4 1v-1Q3 15 4 9l1-2V4l4 1q3-1 6 0l4-1v3l1 2q1 6-5 7v6.4A11 11 0 0 0 12 1'],
    ['Boosty','Поддержка разработки','Support development',cfg.showSupport&&/^https:\/\/boosty\.to\/[a-zA-Z0-9_][\w.-]*\/?$/.test(cfg.boosty)?cfg.boosty:''],
    ['YouTube','Демонстрации и инструкции','Demos and guides',safe(cfg.youtube,['youtube.com','www.youtube.com','youtu.be']),'M1 7Q1 4 5 4h14q4 0 4 4v8q0 4-4 4H5q-4 0-4-4zm9 1v8l7-4z'],
    ['TikTok','Короткие видео','Short videos',safe(cfg.tiktok,['www.tiktok.com','tiktok.com']),'M13 2h4q0 5 5 5v4l-5-1v6a7 7 0 1 1-7-7v4a3 3 0 1 0 3 3z']
  ];
  function community(){
    $('#social').replaceChildren();$('#feedback').replaceChildren();
    for(const [title,ru,eng,url,path] of channels){
      if(!url)continue;
      const a=add($('#social'),'a');ext(a,url);
      if(title==='Boosty'){
        a.target='_blank';
        a.innerHTML='<img src="assets/boosty.svg" alt="" width="30" height="30">';
      }else a.innerHTML=`<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${path}"/></svg>`;
      add(a,'b',title==='Telegram'?tr('Telegram-канал','Telegram channel'):title==='Telegram Chat'?tr('Telegram-чат','Telegram chat'):title);
      add(a,'small',tr(ru,eng));
    }
    const channelUrl=title=>channels.find(row=>row[0]===title)[3];
    const fallback=channelUrl('Telegram Chat')||channelUrl('Discord')||(/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(cfg.email)?`mailto:${cfg.email}`:'');
    const issues=originOK?repo+'/issues/new':fallback;
    if(issues){
      ext($('#issues'),originOK?issues+'/choose':fallback);
      if(originOK){
        ext($('#issuesList'),repo+'/issues');
        ext($('#releasesList'),releases);
      }
      for (const [label,suffix] of [[tr('Сообщить об ошибке','Report a bug'),'?template=bug.yml'],[tr('Предложить идею','Suggest a feature'),'?template=idea.yml'],[tr('Задать вопрос','Ask a question'),'?template=question.yml']]){
        const a=add($('#feedback'),'a',label);a.className='textLink';ext(a,issues+(originOK?suffix:''));
      }
    }
    $('#community').hidden=!issues&&!$('#social').childElementCount;
    $('#support').hidden=!channelUrl('Boosty');
    $('#supportText').textContent=tr(cfg.supportText,cfg.supportTextEn);
    ext($('#donate'),channelUrl('Boosty'));
  }
  const strings=all('[data-en]').map(el=>[el,el.textContent]);
  const history=add($('#updates>div'),'a');
  history.id='historyLink';history.className='textLink';history.href='history.html';
  function render(){
    document.documentElement.lang=en?'en':'ru';
    document.title=name+tr(' — игровой оверлей клавиатуры и мыши',' — keyboard and mouse overlay');
    $('#lang span').textContent=tr('RU','EN');$('#lang').ariaLabel=tr('Switch to English','Переключить на русский');
    strings.forEach(([node,ru])=>node.textContent=tr(ru,node.dataset.en).replaceAll('NEXORA',name));
    all('.brand').forEach(el=>el.lastChild.textContent=name);
    $('.signature').firstChild.textContent=name+' ';$('.by b').textContent=author;
    all('.signature span,footer span').forEach(el=>el.textContent='by '+author);
    $('#gallery').replaceChildren();
    shots.forEach(([,ru,eng],i)=>{
      const b=add($('#gallery'),'button');add(b,'small',String(i+1).padStart(2,'0'));add(b,'span',tr(ru,eng));b.onclick=()=>showShot(i);
    });
    $('#questions').replaceChildren();
    for(const [q,a,qe,ae] of faq){const item=add($('#questions'),'details');add(item,'summary',tr(q,qe));add(item,'p',tr(a,ae));}
    $('#plans').replaceChildren();
    cfg.roadmap.forEach(([ru,eng],i)=>{
      const plan=add($('#plans'),'div');
      add(plan,'b',tr(['В разработке','Запланировано','Рассматривается'],['In development','Planned','Under consideration'])[i]);
      add(plan,'p',tr(ru,eng));
    });
    showShot(selected);labelAuto();community();
    $('#version').textContent=release.version||'';
    $('#date').textContent=published?cfg.publishedDate:tr('Дата публикации пока не объявлена','Publication date to be announced');
    $('#notes').textContent=tr(release.notes,release.notesEn)||'';
    $('#hash').textContent=release.sha256||'—';
    $('#size').textContent=release.size?' · '+(release.size/1048576).toFixed(2)+tr(' МиБ',' MiB'):'';
    $('#pending').hidden=!!published;$('#copy').hidden=!published;
    if(!published){
      $('.intro a[href="#download"] span').textContent=tr('Статус выпуска','Release status');
      $('.actions a[href="#download"] span').textContent=tr('Выпуск','Release');
    }
    const lang=en?'?lang=en':'';
    history.textContent=tr('Что нового →','Release history →');history.href='history.html'+lang;
    $('#faq .textLink').href=history.getAttribute('href');
    $('#guideLink').href='guide.html'+lang;
    $('#footerHelp').href='guide.html'+lang;
    all('.privacyLink').forEach(el=>el.href='privacy.html'+lang);
    $('#obsLink').href=$('#guideLink').getAttribute('href')+'#obs';
    if(published){ext($('#get'),link);ext($('#previous'),releases);}
  }
  $('#copy').onclick=async()=>{
    if(!link)return;
    try{await navigator.clipboard.writeText(link);$('#copy').textContent=tr('Ссылка скопирована','Copied');}
    catch{window.prompt(tr('Скопируй ссылку','Copy the link'),link);}
  };
  $('#lang').onclick=()=>{
    en=!en;
    const url=new URL(location.href);
    if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
    try{window.history.replaceState(null,'',url);}catch{/* Local file policy may restrict history. */}
    render();
  };
  render();
})();
