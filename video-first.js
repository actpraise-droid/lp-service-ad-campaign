(() => {
  'use strict';
  const cases = {
    pizza: {title:'飲食',subtitle:'薪窯ピザ'},
    vanity: {title:'リフォーム',subtitle:'洗面室'},
    shoes: {title:'商品・EC',subtitle:'ランニングシューズ'},
    recruit: {title:'採用',subtitle:'製造職の採用'},
    salon: {title:'美容',subtitle:'ヘアサロン'},
    estate: {title:'不動産',subtitle:'海辺のマンション'},
    cm: {title:'CM制作', subtitle:'上の園商事 リフォーム篇'},
    cafe: {title:'カフェ・飲食', subtitle:'朝を、ひと口。'},
    living: {title:'住まい・リフォーム', subtitle:'木と暮らす家。'},
    product: {title:'商品・EC', subtitle:'琥珀の余韻。'},
    source: {title:'編集前の元動画', subtitle:'実写とAI生成素材・25秒・無音', stock:true, duration:25, video:'source-25s.mp4',poster:'source-poster.webp'},
    'edit-a': {title:'パターンA・雰囲気から', subtitle:'香りで、ひと息。', stock:true, description:'朝の光が差す店内から、湯気の立つ一杯へ。ゆっくり過ごす時間を描きました。'},
    'edit-b': {title:'パターンB・つくる場面から', subtitle:'その一杯に、目がとまる。', stock:true, description:'豆の質感とバリスタの手元を近くから。抽出の瞬間までを追います。'},
    'edit-c': {title:'パターンC・使う場面から', subtitle:'次の休憩は、コーヒーに。', stock:true, description:'クロワッサンとコーヒーを並べ、朝のひと休みを提案します。'},
  };
  const services={video:'広告動画パック',cm:'CM制作',image:'画像制作',youtube:'YouTube運営',lp:'LP制作',both:'動画＋LP制作'};
  const industries={recruit:'製造・採用',estate:'不動産',cafe:'飲食・カフェ',product:'商品・EC',living:'住宅・リフォーム',beauty:'美容・サロン',school:'スクール・ジム',service:'企業・地域サービス',other:'その他'};
  const materials={ready:'動画がある',planned:'これから撮影する',advice:'何を撮ればよいか相談したい'};
  const industryField=document.getElementById('inquiry-industry');
  const purposeField=document.getElementById('inquiry-purpose');
  const materialsField=document.getElementById('inquiry-materials');
  const dialog=document.getElementById('media-dialog');
  const video=document.getElementById('demo-video');
  const image=document.getElementById('demo-image');
  const note=document.getElementById('dialog-note');
  let galleryFormat='video',compareFormat='video',variant='a',selected=null,activeMedia=null,opener=null,service='video';
  function track(name,details){if(typeof window.gtag==='function')window.gtag('event',name,details);}
  function inquiryText(){
    const lines=['ご相談内容：'+services[service],'業種：'+(industries[industryField.value]||'未選択'),'制作したいもの・用途：'+(purposeField.value.trim()||'これから相談したい')];
    if(service!=='lp')lines.push('動画素材：'+(materials[materialsField.value]||'未選択'));
    if(selected&&service!=='lp')lines.push('気になった見本：'+cases[selected].title+'「'+cases[selected].subtitle+'」');
    return lines.join('\n');
  }
  // Hand the visitor's own choices to the LP form through this tab's session
  // storage. Nothing is put in the URL or sent to analytics.
  function savePrefill(){
    const lines=[];
    if(service==='both'||service==='lp')lines.push('ご相談内容：'+services[service]);
    if(industries[industryField.value])lines.push('業種：'+industries[industryField.value]);
    if(purposeField.value.trim())lines.push('制作したいもの・用途：'+purposeField.value.trim());
    if(service!=='lp'&&materials[materialsField.value])lines.push('動画素材：'+materials[materialsField.value]);
    if(service!=='lp'&&selected)lines.push('気になった見本：'+cases[selected].title+'「'+cases[selected].subtitle+'」');
    try{
      if(lines.length)sessionStorage.setItem('dosen_inquiry_prefill_v1',JSON.stringify({text:lines.join('\n'),savedAt:Date.now()}));
      else sessionStorage.removeItem('dosen_inquiry_prefill_v1');
    }catch(_){/* The form still opens, just empty. */}
  }
  function updateContact(){
    const web=document.getElementById('lp-form-contact');
    if(web){
      const creative=['video','image','youtube','cm'].includes(service);
      web.href=creative?'services/creative-contact.html?service='+service:'services/lp-production.html#contact';
      web.firstChild.nodeValue=(service==='lp'?'LP・漫画LP':services[service])+'の相談フォームへ ';
    }
    const subject=services[service]+'の相談'+(industries[industryField.value]?'｜'+industries[industryField.value]:'')+(selected&&service!=='lp'?'｜'+cases[selected].title+'の見本について':'');
    document.getElementById('email-contact').href='mailto:m.komatsu@dosen-lab.co.jp?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(inquiryText());
    document.getElementById('contact-selection').textContent='ご相談内容：'+services[service];
    document.querySelectorAll('[data-service-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.serviceChoice===service)));
    const summary=document.getElementById('selected-sample');
    summary.hidden=!selected||service==='lp';
    summary.textContent=selected?'気になった見本：'+cases[selected].title+'「'+cases[selected].subtitle+'」':'';
    document.getElementById('inquiry-materials-wrap').hidden=service==='lp';
  }
  function chooseService(value){if(!services[value])return;service=value;if(service==='lp'||service==='image'||service==='youtube')selected=null;updateContact();}
  function chooseIndustry(value){if(!industries[value])return;industryField.value=value;selected=null;updateContact();}
  function selectConsult(key){if(!cases[key])return;selected=key;service='cm';const sector=({cm:'living',salon:'beauty',pizza:'cafe',vanity:'living',shoes:'product'})[key]||key;if(industries[sector])industryField.value=sector;updateContact();}
  const reels=Array.from(document.querySelectorAll('.reel'));
  const status=document.getElementById('gallery-status');
  const grid=document.getElementById('reel-grid');
  const types=document.getElementById('reel-types');
  const nav=document.getElementById('reel-nav');
  let genre='すべて';
  function showGallery(mode,filter){
    galleryFormat=mode;
    genre=filter;
    const still=mode==='image';
    grid.hidden=types.hidden=still;
    document.getElementById('still-gallery').hidden=!still;
    document.getElementById('reel-info').hidden=still;
    document.querySelectorAll('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.format)));
    types.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(genre===b.dataset.genre)));
    reels.forEach(card=>card.hidden=genre!=='すべて' && card.dataset.category!==genre);
    const count=reels.filter(r=>!r.hidden).length;
    status.textContent=still?'静止画3点　／　選ぶと拡大します。':(genre==='すべて'?'全':genre+'　')+count+'本　／　タップすると音声付きで再生します。';
  }
  function visitAnchor(){
    const target=reels.find(card=>'#'+card.id===location.hash);
    if(target){showGallery('video','すべて');target.scrollIntoView({block:'center'});}
  }
  window.addEventListener('hashchange',visitAnchor);
  visitAnchor();
  function matches(){return reels.filter(r=>!r.hidden).map(r=>r.querySelector('[data-open]'));}
  nav.addEventListener('click',event=>{
    const b=event.target.closest('[data-step]');
    if(!b)return;
    const list=matches();
    const i=list.findIndex(el=>el.dataset.open===activeMedia);
    const next=list[(i+Number(b.dataset.step)+list.length)%list.length];
    openMedia(next.dataset.open,'video',opener);
  });
  function openMedia(key,kind,trigger){
    const c=cases[key];if(!c)return;
    document.querySelector('#commercial video').pause();
    activeMedia=key;opener=trigger;
    const actual=kind==='current'?galleryFormat:kind;
    const duration=key==='cm'?34.5:c.duration||15;
    const list=matches();
    const index=list.findIndex(b=>b.dataset.open===key);
    const inGallery=actual==='video' && index>=0 && !grid.hidden;
    nav.hidden=!inGallery||list.length<2;
    dialog.classList.toggle('show-reel',inGallery);
    dialog.classList.toggle('wide-reel',key==='cm');
    document.getElementById('reel-pos').textContent=(index+1)+' / '+list.length;
    const folder=c.stock?'assets/coffee26/':'assets/collection26/';
    document.getElementById('dialog-category').textContent=actual==='video'?'VIDEO / '+duration+' SECONDS':'STATIC IMAGE / 4:5';
    document.getElementById('dialog-title').textContent=inGallery?list[index].closest('.reel').querySelector('h3').textContent:c.title+'｜制作デモ';
    video.pause();video.removeAttribute('src');video.load();image.removeAttribute('src');
    video.hidden=actual!=='video';image.hidden=actual!=='image';
    note.textContent=(c.stock?'実写とAI生成画像を使った制作デモです。':'AI生成素材を使用した制作デモです。')+(actual==='video'?duration+(key!=='source'?'秒・ナレーションと音楽付き。':'秒・音声なし。'):'静止画の見本です。');
    if(actual==='video'){
      const group=['recruit','salon','estate'].includes(key)?'trio27':['pizza','vanity','shoes'].includes(key)?'genre27':null;
      video.src=key==='cm'?'assets/uenosono-cm.mp4':group?'assets/'+group+'/'+key+'.mp4':(c.stock?folder:'assets/advoice/')+(c.video||key+'-15s.mp4');
      video.poster=inGallery?list[index].querySelector('img').src:folder+(c.poster||key+'-poster.webp');
      if(key==='cm')note.textContent='上の園商事様 リフォーム篇　／　34.5秒・音声あり';
      video.setAttribute('aria-label',c.title+'の'+duration+'秒動画');
    }else{
      image.src=folder+key+(c.stock?'-static.png':'-poster.png');
      image.alt=c.title+'の静止画制作デモ。'+c.subtitle;
    }
    document.body.style.overflow='hidden';if(!dialog.open){dialog.showModal();document.getElementById('dialog-close').focus();}
    if(actual==='video')video.play().catch(()=>{note.textContent+=' 再生ボタンを押してご確認ください。';});
    track('creative_sample_open',{sample_id:key,media_type:actual});
  }
  function updateComparison(){
    const key='edit-'+variant,c=cases[key];
    const poster=document.getElementById('result-poster');
    const button=document.getElementById('result-open');
    poster.src='assets/coffee26/'+key+(compareFormat==='image'?'-static.webp':'-poster.webp');
    poster.alt=c.title+'：'+c.subtitle;poster.width=540;poster.height=compareFormat==='image'?675:960;
    button.dataset.open=key;button.dataset.kind=compareFormat;
    button.classList.toggle('is-image',compareFormat==='image');
    button.setAttribute('aria-label',c.title+(compareFormat==='image'?'の静止画を拡大':'の15秒広告を再生'));
    document.getElementById('result-play').textContent=compareFormat==='image'?'＋':'▶';
    document.getElementById('result-kicker').textContent='PATTERN '+variant.toUpperCase()+' / '+c.title.split('・')[1];
    document.getElementById('result-title').textContent=c.subtitle;
    document.getElementById('result-description').textContent=c.description;
    document.querySelectorAll('[data-variant]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.variant===variant)));
    document.querySelectorAll('[data-compare-format]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.compareFormat===compareFormat)));
  }
  document.getElementById('result-title').setAttribute('aria-live','polite');
  document.addEventListener('click',event=>{
    const control=event.target.closest('button,a');if(!control)return;
    if(control.dataset.open)openMedia(control.dataset.open,control.dataset.kind,control);
    if(control.dataset.industry)chooseIndustry(control.dataset.industry);
    if(control.dataset.service)chooseService(control.dataset.service);
    if(control.dataset.serviceChoice)chooseService(control.dataset.serviceChoice);
    if(control.dataset.consult)selectConsult(control.dataset.consult);
    if(control.dataset.variant){variant=control.dataset.variant;updateComparison();}
    if(control.dataset.compareFormat){compareFormat=control.dataset.compareFormat;updateComparison();}
    if(control.dataset.format)showGallery(control.dataset.format,genre);
    if(control.dataset.genre || control.dataset.jump)showGallery('video',control.dataset.genre||control.dataset.jump);
    if(control.tagName==='A'){
      const href=control.getAttribute('href')||'';
      if(href==='services/lp-production.html#contact' && control.id!=='lp-form-contact')chooseService('lp');
      if(control.id==='lp-form-contact'||href==='services/lp-production.html#contact')savePrefill();
      const name=control.dataset.analyticsEvent||(href==='#contact'?'contact_click':null);
      if(name){
        // The email body can contain customer-entered information; keep it out of analytics.
        const trackedUrl=href.startsWith('mailto:')?href.split('?')[0]:control.href;
        track(name,{link_url:trackedUrl,page_location:location.href,sample_id:selected||'none',service_type:service});
        // A channel click is not a completed inquiry.
        if(name==='email_click'&&typeof window.fbq==='function')window.fbq('trackCustom','Contact',{source:name,page_location:location.href});
      }
    }
  });
  document.getElementById('dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    const r=dialog.getBoundingClientRect();
    if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close();
  });
  dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();document.body.style.overflow='';opener?.focus();});
  video.addEventListener('error',()=>{if(video.getAttribute('src'))note.textContent='動画を読み込めませんでした。閉じて、もう一度お試しください。';});
  image.addEventListener('error',()=>{if(image.getAttribute('src'))note.textContent='画像を読み込めませんでした。閉じて、もう一度お試しください。';});
  document.getElementById('dialog-consult').addEventListener('click',()=>{selectConsult(activeMedia);dialog.close();setTimeout(()=>document.getElementById('contact').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}),0);});
  industryField.addEventListener('change',()=>{selected=null;updateContact();});
  purposeField.addEventListener('input',updateContact);
  materialsField.addEventListener('change',updateContact);
  const example=new URLSearchParams(location.search).get('example');
  const plan = new URLSearchParams(location.search).get('plan');
  const plans = new Map([
  [
    "first",
    [
      "salon",
      "美容室の初回カット予約向け。相談する場面と仕上がりをつないだ15秒の縦型広告を作りたいです。"
    ]
  ],
  [
    "return",
    [
      "salon",
      "美容室の再来店向け。ブローの手元と担当者を見せ、指名予約へ案内する15秒の縦型広告を相談したいです。"
    ]
  ],
  [
    "seat",
    [
      "pizza",
      "飲食店の席予約向け。焼き上がりと店内のテーブルを映し、空席確認へつなぐ15秒の縦型広告を希望します。"
    ]
  ],
  [
    "takeout",
    [
      "pizza",
      "テイクアウト向け。焼き上がりから箱を閉じる場面へつなぎ、受け取り時間の選択を促す15秒の縦型広告を希望します。"
    ]
  ]
]);
  const preset = plans.get(plan);
  if(location.hash==='#contact' && preset && preset[0]===example && !purposeField.value){
    purposeField.value=preset[1];
  }
  if(location.hash==='#contact' && ['cm','cafe','living','product','pizza','vanity','shoes','recruit','salon','estate'].includes(example)) selectConsult(example);
  else updateContact();
})();

{
 const cm = document.querySelector('#commercial video');
 const start = document.querySelector('.cm-start');
 cm.controls = false;
 start.hidden = false;
 function showPlayer(){start.hidden=true;cm.controls=true;}
 start.addEventListener('click',()=>{showPlayer();cm.focus();cm.play().catch(()=>{cm.controls=true;});});
 cm.addEventListener('play',showPlayer);
}
