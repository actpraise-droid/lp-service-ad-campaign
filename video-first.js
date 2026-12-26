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
  const services={video:'動画・画像制作',lp:'LP制作',both:'動画＋LP制作'};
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
    if(service==='both')lines.push('ご相談内容：'+services.both);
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
    const subject=services[service]+'の相談'+(industries[industryField.value]?'｜'+industries[industryField.value]:'')+(selected&&service!=='lp'?'｜'+cases[selected].title+'の見本について':'');
    document.getElementById('email-contact').href='mailto:m.komatsu@dosen-lab.co.jp?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(inquiryText());
    document.getElementById('contact-selection').textContent='ご相談内容：'+services[service];
    document.querySelectorAll('[data-service-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.serviceChoice===service)));
    const summary=document.getElementById('selected-sample');
    summary.hidden=!selected||service==='lp';
    summary.textContent=selected?'気になった見本：'+cases[selected].title+'「'+cases[selected].subtitle+'」':'';
    document.getElementById('inquiry-materials-wrap').hidden=service==='lp';
  }
  function chooseService(value){if(!services[value])return;service=value;if(service==='lp')selected=null;updateContact();}
  function chooseIndustry(value){if(!industries[value])return;industryField.value=value;selected=null;updateContact();}
  function selectConsult(key){if(!cases[key])return;selected=key;service='video';const sector=({salon:'beauty',pizza:'cafe',vanity:'living',shoes:'product'})[key]||key;if(industries[sector])industryField.value=sector;updateContact();}
  function openMedia(key,kind,trigger){
    const c=cases[key];if(!c)return;
    document.querySelector('#commercial video').pause();
    activeMedia=key;opener=trigger;
    const actual=kind==='current'?galleryFormat:kind;
    const duration=c.duration||15;
    const folder=c.stock?'assets/coffee26/':'assets/collection26/';
    document.getElementById('dialog-category').textContent=actual==='video'?'VIDEO / '+duration+' SECONDS':'STATIC IMAGE / 4:5';
    document.getElementById('dialog-title').textContent=c.title+'｜制作デモ';
    video.pause();video.removeAttribute('src');video.load();image.removeAttribute('src');
    video.hidden=actual!=='video';image.hidden=actual!=='image';
    note.textContent=(c.stock?'実写とAI生成画像を使った制作デモです。':'AI生成素材を使用した制作デモです。')+(actual==='video'?duration+(key!=='source'?'秒・ナレーションと音楽付き。':'秒・音声なし。'):'静止画の見本です。');
    if(actual==='video'){
      video.src=(c.stock?folder:'assets/advoice/')+(c.video||key+'-15s.mp4');video.poster=folder+(c.poster||key+'-poster.webp');
      video.setAttribute('aria-label',c.title+'の'+duration+'秒動画');
    }else{
      image.src=folder+key+(c.stock?'-static.png':'-poster.png');
      image.alt=c.title+'の静止画制作デモ。'+c.subtitle;
    }
    document.body.style.overflow='hidden';dialog.showModal();document.getElementById('dialog-close').focus();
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
    if(control.dataset.format){
      galleryFormat=control.dataset.format;
      document.querySelectorAll('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b===control)));
      document.querySelectorAll('.sample-media').forEach(b=>b.setAttribute('aria-label',cases[b.dataset.open].title+(galleryFormat==='video'?'の動画見本を再生':'の静止画見本を拡大')));
      document.querySelectorAll('.sample-card .media-type').forEach(el=>el.textContent=galleryFormat==='video'?'15秒 / 音声あり':'4:5 / 静止画');
      document.querySelectorAll('.sample-card .play-icon').forEach(el=>el.textContent=galleryFormat==='video'?'▶':'＋');
      document.querySelectorAll('.sample-card .view-label').forEach(el=>el.textContent=galleryFormat==='video'?'動画を再生':'画像を拡大');
      document.getElementById('gallery-status').textContent=galleryFormat==='video'?'3種類の縦型動画。各15秒・ナレーションと音楽付き。タップすると大きく再生できます。':'3種類の静止画。タップすると大きな画像で文字や仕上がりを確認できます。';
    }
    if(control.tagName==='A'){
      const href=control.getAttribute('href')||'';
      if(href==='services/lp-production.html#contact')savePrefill();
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
