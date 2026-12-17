(() => {
  const c=window.NEXORA,r=window.NEXORA_RELEASE||{};
  const en=new URLSearchParams(location.search).get('lang')==='en';
  const published=c.owner&&c.repository&&r.owner===c.owner&&r.repository===c.repository&&r.channel==='stable'&&/^\d{4}-\d\d-\d\d$/.test(c.publishedDate)&&/^[A-F0-9]{64}$/.test(r.sha256);
  const home=en?'index.html?lang=en':'index.html';
  document.documentElement.lang=en?'en':'ru';
  document.querySelector('.brand').href=home;
  document.querySelector('header .textLink').href=home+'#updates';
  if(en){
    document.title='What’s new · NEXORA';
    document.querySelector('h2').textContent='What’s new';
  }
  const text=(ru,eng)=>en?eng:ru;
  const rows=[
    ['1.5.0','Public Release Update',text('Отдельное окно для OBS Studio, обучение, поиск по справке и проверка обновлений.','Separate OBS Studio window, onboarding, searchable help and update checks.'),text('Экспорт и восстановление всех настроек, копия перед обновлением формата.','Settings transfer and backups before migration.')],
    ['1.4.0','Competitive Update',text('Профили RIVALS, статический прицел, индикатор движения, тренажёры и быстрое меню.','RIVALS layouts, static crosshair, movement indicators, training and quick menu.'),text('Раздельный масштаб холста и оверлея.','Independent canvas and overlay zoom.'),text('HUD скрывается при работе с настройками. Уточнена обработка Ctrl и Shift.','HUD hides in settings. Improved Ctrl and Shift handling.')],
    ['1.3.0','Visual Evolution',text('Десять новых корпусов мыши, восемь форм клавиш и семь материалов.','Ten mouse shells, eight key shapes and seven materials.'),text('Миниатюры, поиск профилей, управление подсветкой и глубиной клавиш.','Profile previews and search, key depth and lighting controls.')],
    ['1.2.0','Input Studio',text('Живой предпросмотр, комплекты с примеркой и обмен профилями.','Live preview, style presets and profile sharing.'),text('Выравнивание и групповое выделение в редакторе.','Alignment and multi-selection in the editor.'),text('Исправлены обрезанные подписи и прозрачность в предпросмотре.','Fixed clipped labels and preview opacity.')],
    ['1.1.0','Performance Update',text('Модульный HUD, мониторинг, статистика, автопрофили и режим стримера.','Modular HUD, monitoring, statistics, automatic profiles and streamer mode.')],
    ['1.0.0',text('Первый выпуск','First release'),text('Переносимый визуализатор клавиатуры и мыши.','Portable keyboard and mouse visualizer.')]
  ];
  const add=(parent,tag,label)=>{const el=document.createElement(tag);el.textContent=label;parent.append(el);return el;};
  for(const [v,title,features,changes,fixes] of rows){
    const item=add(document.querySelector('#timeline'),'article','');
    const current=r.version===v;
    if(current)add(item,'b',text('Последняя версия','Latest version'));
    add(item,'h3',`${v} · ${title}`);
    add(item,'small',current?(published?c.publishedDate:text('Готовится к публикации','Preparing for publication')):text('Дата публикации не указана','Publication date unavailable'));
    add(item,'p',text('Новое: ','New: ')+features);
    if(changes)add(item,'p',text('Улучшения: ','Improvements: ')+changes);
    if(fixes)add(item,'p',text('Исправления: ','Fixes: ')+fixes);
    if(current&&published){
      const a=add(item,'a',text('Скачать →','Download →'));a.className='textLink';a.href=home+'#download';
    }
  }
})();
