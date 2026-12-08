const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
$$('.welcome,.skills article,.actions a,blockquote,.status-card,.quest-grid article,.certificate-card,.save-terminal,.music-hint,.music-badge,.volume-popover').forEach((box,index)=>{box.classList.add('pixel-box',`variant-${index%3}`);if(box.classList.contains('primary'))box.classList.add('primary')});
const reactor=document.createElement('div');reactor.className='beat-reactor';reactor.setAttribute('aria-hidden','true');$('.photo-wrap').append(reactor);
const musicBadge=document.createElement('button'),musicHint=document.createElement('div');musicBadge.id='musicBadge';musicBadge.className='music-badge pixel-box variant-1';musicBadge.setAttribute('aria-label','Play music');musicHint.className='music-hint pixel-box variant-2';musicHint.textContent='PLAY MUSIC';const xpControl=$('.xp');xpControl.classList.add('music-control');xpControl.replaceChildren(musicBadge);$('.photo-wrap').append(musicHint);
const beatCells=Array.from({length:20},()=>{const cell=document.createElement('i');cell.className='beat-cell';reactor.append(cell);return cell});function paintBeatCells(step=0){const colors=['#e5322d','#2447c4','#f5c728','transparent'];beatCells.forEach((cell,index)=>{const state=(index+step*3+Math.floor(index/5)*step)%4;cell.style.setProperty('--cell-color',colors[state]);cell.style.setProperty('--cell-opacity',state===3?'0':'1')})}paintBeatCells();
const photos=$$('.portrait'), dots=$$('.photo-dots button');let photo=1;
function setPhoto(i){photos[photo].classList.remove('active');dots[photo]?.classList.remove('on');photo=i;photos[photo].classList.add('active');dots[photo]?.classList.add('on');$('.photo-frame').classList.add('photo-changing');setTimeout(()=>$('.photo-frame').classList.remove('photo-changing'),850)}
dots.forEach((d,i)=>d.onclick=()=>setPhoto(i));
const theme=$('.theme'), body=document.body;function themeIcon(){theme.innerHTML=`<svg><use href="#i-${body.classList.contains('dark')?'sun':'moon'}"/></svg>`}body.classList.toggle('dark',(localStorage.theme??'light')==='dark');themeIcon();
function triggerModeFlash(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||body.classList.contains('motion-paused'))return;body.classList.remove('pixel-mode-flash');void body.offsetWidth;body.classList.add('pixel-mode-flash');clearTimeout(triggerModeFlash._t);triggerModeFlash._t=setTimeout(()=>body.classList.remove('pixel-mode-flash'),340)}
window.triggerPixelModeFlash=triggerModeFlash;
theme.onclick=()=>{triggerModeFlash();body.classList.toggle('dark');localStorage.theme=body.classList.contains('dark')?'dark':'light';themeIcon();window.playPixelSfx?.('switch')};
const audio=$('#bgAudio'),volume=$('.volume'),steps=$('.volume-steps');let muted=localStorage.muted==='true',vol=Number(localStorage.volume??.35),played=false;function audioState(){audio.volume=vol;audio.muted=muted;volume.innerHTML='<svg><use href="#i-speaker"/></svg>';steps.innerHTML='';for(let i=1;i<=10;i++){let b=document.createElement('button');b.className=i<=Math.round(vol*10)&&!muted?'on':'';b.onclick=e=>{e.stopPropagation();vol=i/10;muted=false;localStorage.volume=vol;localStorage.muted=false;audioState();audio.play().catch(()=>{})};steps.append(b)}}audioState();volume.onclick=e=>{e.stopPropagation();muted=!muted;localStorage.muted=muted;audioState()};document.addEventListener('click',e=>burst(e.clientX,e.clientY));document.addEventListener('visibilitychange',()=>{if(document.hidden){played=!audio.paused;audio.pause()}else if(played&&!muted)audio.play().catch(()=>{})});
function updateMusicControl(){const active=played&&!audio.paused&&!muted;musicBadge.innerHTML=`<svg><use href="#i-speaker"/></svg><span>${active?'MUSIC ON':'PLAY MUSIC'}</span>`;musicBadge.classList.toggle('on',active);musicHint.classList.toggle('hidden',played||window.scrollY>35)}musicBadge.addEventListener('click',event=>{event.stopPropagation();const active=played&&!audio.paused&&!muted;if(active){audio.pause();muted=true;reactorRunning=false;reactor.style.setProperty('--reactor-scale','1');reactor.style.setProperty('--reactor-rotate','0deg');reactor.style.setProperty('--reactor-opacity','.55');paintBeatCells(0);localStorage.muted=true;audioState()}else{muted=false;played=true;localStorage.muted=false;audioState();audio.play().catch(()=>{})}updateMusicControl()});audio.addEventListener('play',updateMusicControl);audio.addEventListener('pause',updateMusicControl);window.addEventListener('scroll',updateMusicControl,{passive:true});updateMusicControl();
audio.addEventListener('ended',()=>{if(photos.length>1)setPhoto((photo+1)%photos.length);audio.currentTime=0;if(played&&!muted)audio.play().catch(()=>{})});
let audioContext,analyserNode,frequencyData,reactorRunning=false,lastBeat=false,cellStep=0,lastCellShift=0;function activateReactor(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||reactorRunning)return;try{audioContext??=new AudioContext();if(!analyserNode){const source=audioContext.createMediaElementSource(audio);analyserNode=audioContext.createAnalyser();analyserNode.fftSize=64;analyserNode.smoothingTimeConstant=.24;source.connect(analyserNode);analyserNode.connect(audioContext.destination);frequencyData=new Uint8Array(analyserNode.frequencyBinCount)}audioContext.resume();reactorRunning=true;const react=()=>{if(!reactorRunning)return;analyserNode.getByteFrequencyData(frequencyData);const bass=frequencyData.slice(0,10).reduce((sum,value)=>sum+value,0)/(10*255),energy=Math.min(1,bass*2),hit=energy>.2,now=performance.now(),cadence=energy>.32?260:420;if(now-lastCellShift>cadence){cellStep++;paintBeatCells(cellStep);lastCellShift=now}if(hit&&!lastBeat){cellStep++;paintBeatCells(cellStep);lastCellShift=now}if(energy<.13)lastBeat=false;else lastBeat=hit;reactor.style.setProperty('--reactor-scale',(1+energy*.28).toFixed(3));reactor.style.setProperty('--reactor-rotate',`${Math.round(energy*5)}deg`);reactor.style.setProperty('--reactor-opacity',(.5+energy*.42).toFixed(2));reactor.style.setProperty('--reactor-fill',(.14+energy*.4).toFixed(2));reactor.style.setProperty('--reactor-shadow',`${9+Math.round(energy*11)}px ${9+Math.round(energy*11)}px 0 rgba(229,50,45,${(.35+energy*.5).toFixed(2)}),-${7+Math.round(energy*9)}px -${7+Math.round(energy*9)}px 0 rgba(43,170,94,${(.32+energy*.48).toFixed(2)})`);document.dispatchEvent(new CustomEvent('portfolio-beat',{detail:{energy}}));requestAnimationFrame(react)};react()}catch{reactor.classList.add('fallback-beat')}}audio.addEventListener('play',activateReactor);
function burst(x,y){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<7;i++){let p=document.createElement('i');p.className='burst';p.style.left=x+'px';p.style.top=y+'px';p.style.setProperty('--x',(Math.random()*58-29)+'px');p.style.setProperty('--y',(Math.random()*58-29)+'px');document.body.append(p);setTimeout(()=>p.remove(),450)}}
const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.13});$$('.reveal').forEach(e=>observer.observe(e));
const quest=$('#questModal');
let projectTrigger=null, activeProjectImages=[], activeProjectImageIndex=0, selectProjectImage=null;
function closeModalSmoothly(dialog){
  if(!dialog||!dialog.open||dialog.classList.contains('is-closing'))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('motion-paused')){dialog.close();return;}
  window.playPixelSfx?.('close');
  dialog.classList.add('is-closing');
  setTimeout(()=>{dialog.classList.remove('is-closing');if(dialog.open)dialog.close();},180);
}
$$('.quest-grid article').forEach(card=>card.onclick=()=>{
  const project=window.portfolioProjects[Number(card.dataset.project)];
  projectTrigger=card;
  activeProjectImages=project.images||[];
  activeProjectImageIndex=0;
  quest.querySelector('small span').textContent=card.dataset.n;
  quest.querySelector('h2').textContent=project.title;
  quest.querySelector('.project-category').textContent=project.category;
  quest.querySelector('.project-overview').textContent=project.description;
  quest.querySelector('.project-results').textContent=project.result;
  quest.querySelector('.project-tools').textContent=project.tools;
  const thumbnails=quest.querySelector('.project-thumbnails');thumbnails.replaceChildren();
  selectProjectImage=(index)=>{
    activeProjectImageIndex=index;
    const [src,caption]=project.images[index];
    const image=quest.querySelector('.project-preview img');image.src=src;image.alt=caption;
    pixelateImageSwap(image);
    quest.querySelector('figcaption').textContent=caption;
    [...thumbnails.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
  };
  project.images.forEach(([src,caption],index)=>{
    const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',caption);
    const image=document.createElement('img');image.src=src;image.alt='';image.loading='lazy';button.append(image);
    button.onclick=()=>{selectProjectImage(index);window.playPixelSfx?.('blip');};thumbnails.append(button);
  });
  thumbnails.hidden=project.images.length<2;selectProjectImage(0);
  const links=quest.querySelector('.project-links');links.replaceChildren();
  project.links.forEach(([label,url])=>{const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=label+' ↗';links.append(link);});
  window.playPixelSfx?.('unlock');
  quest.showModal();quest.scrollTop=0;
});
quest.addEventListener('keydown',event=>{
  if(!quest.open||activeProjectImages.length<2||!selectProjectImage)return;
  if(event.key==='ArrowLeft'){event.preventDefault();selectProjectImage((activeProjectImageIndex-1+activeProjectImages.length)%activeProjectImages.length);window.playPixelSfx?.('blip');}
  if(event.key==='ArrowRight'){event.preventDefault();selectProjectImage((activeProjectImageIndex+1)%activeProjectImages.length);window.playPixelSfx?.('blip');}
});
quest.addEventListener('close',()=>projectTrigger?.focus({preventScroll:true}));
const certs = [
  { title: 'Data - AI Agent for Data Analysis', issuer: 'IBM SkillsBuild × Hacktiv8', date: 'Jul 2026', category: 'cert', badge: 'IBM SKILLSBUILD', src: 'seftifikat/previews/ibm-skillsbuild.webp', pdf: 'seftifikat/certification.pdf', credentialId: '02777/H8/CSR/ISUE/V/2026' },
  { title: 'Enterprise Agentic AI Bootcamp', issuer: 'BISA AI × Alibaba Cloud', date: 'Sep 2026', category: 'cert', badge: 'AI BOOTCAMP', src: 'seftifikat/previews/ai-bootcamp.webp', pdf: 'seftifikat/AI%20Bootcamp.pdf', credentialId: '805/BISA AI/CERT/2026-X' },
  { title: 'Intro to Data Analytics (Batch 13)', issuer: 'DQLab × UMN', date: '2026', category: 'cert', badge: 'DQLAB', src: 'seftifikat/previews/dqlab-bootcamp.webp', pdf: 'seftifikat/DQlab%20Bootcamp.pdf', credentialId: '#DQLABMBINTLC13AATGUO' },
  { title: 'DevFest Bogor 2026', issuer: 'GDG Bogor', date: 'Nov 2026', category: 'cert', badge: 'GDG EVENT', src: 'seftifikat/previews/gdg-bogor.webp', pdf: 'seftifikat/GDG%20Bogor.pdf', credentialId: 'GDGBGR-LFUZ9K' },
  { title: 'Engineer AI Agents with ADK', issuer: 'Google Cloud', date: '2026', category: 'badge', badge: 'INTERMEDIATE', src: 'seftifikat/Google%20Arcade%202026/+AXzPvUS2QGQ3_J110CkbHpVVR7n8ld7FqtcCEI4zms=.png' },
  { title: 'Build a Data Warehouse with BigQuery', issuer: 'Google Cloud', date: '2026', category: 'badge', badge: 'INTERMEDIATE', src: 'seftifikat/Google%20Arcade%202026/PUSiCmSF+b3bUaIYgmjZAxsxo0ALtju8g3OMu9MR8Fw=.png' },
  { title: 'Develop AI-powered Prototypes in Google AI Studio', issuer: 'Google Cloud', date: '2026', category: 'badge', badge: 'INTRODUCTORY', src: 'seftifikat/Google%20Arcade%202026/XemqcUvTQE65dglOn1zBWtA5uhoWQulCF+Y82SW_njA=.png' },
  { title: 'Analyze Sentiment with Natural Language API', issuer: 'Google Cloud', date: '2026', category: 'badge', badge: 'INTRODUCTORY', src: 'seftifikat/Google%20Arcade%202026/setiv%201.png' },
  { title: 'Build a Data Mesh with Dataplex', issuer: 'Google Cloud', date: '2026', category: 'badge', badge: 'INTRODUCTORY', src: 'seftifikat/Google%20Arcade%202026/57Km4VtqMZ1aNHtmNLCkRTas4r0vcu7f+lQvUO9epME=.png' },
  { title: 'Create and Manage Cloud Spanner Instances', issuer: 'Google Cloud', date: '2026', category: 'badge', badge: 'INTRODUCTORY', src: 'seftifikat/Google%20Arcade%202026/evdyXTK+7bFYY0CtRYIuU_Nx4a0TW06vwiIjxVcKYMY=.png' },
  { title: 'Implement Event-Driven Messaging and Automation', issuer: 'Google Cloud', date: '2026', category: 'badge', badge: 'INTRODUCTORY', src: 'seftifikat/Google%20Arcade%202026/N+xUAUCI22RMSyUybS+NuGwQo7kggIF2ncKAD+sqBeU=.png' }
];
const cg = $('#certificateGrid'), cm = $('#certificateModal');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');
let activeCertFilter = 'all', activeCertList = certs.slice(), activeCertPos = 0, certTrigger = null;

const certToolbar = document.createElement('div');
certToolbar.className = 'cert-toolbar';
const certCounts = { all: certs.length, cert: certs.filter(c => c.category === 'cert').length, badge: certs.filter(c => c.category === 'badge').length };
certToolbar.innerHTML = `
  <div class="cert-filters" role="group" aria-label="Filter certificates">
    <button type="button" class="cert-filter is-active" data-filter="all" aria-pressed="true"><span>ALL</span><small>${certCounts.all}</small></button>
    <button type="button" class="cert-filter" data-filter="cert" aria-pressed="false"><span>CERTIFICATES</span><small>${certCounts.cert}</small></button>
    <button type="button" class="cert-filter" data-filter="badge" aria-pressed="false"><span>GOOGLE CLOUD</span><small>${certCounts.badge}</small></button>
  </div>
  <div class="cert-toolbar-right">
    <a class="cert-gdev-pill" href="https://g.dev/muhamadfirmansyah" target="_blank" rel="noopener noreferrer">Google Dev Profile ↗</a>
    <div class="cert-meter">
      <span class="cert-meter-label">UNLOCKED</span>
      <div class="cert-meter-blocks" aria-hidden="true">${certs.map((_, i) => `<i style="--block-i:${i}"></i>`).join('')}</div>
      <strong class="cert-meter-value" aria-live="polite">${certs.length}/${certs.length}</strong>
    </div>
  </div>
`;
cg.before(certToolbar);

function openCertificateModal(cert, triggerEl) {
  certTrigger = triggerEl || certTrigger;
  activeCertList = certs.filter(item => activeCertFilter === 'all' || item.category === activeCertFilter);
  activeCertPos = Math.max(0, activeCertList.indexOf(cert));
  renderCertificateModal(cert);
  window.playPixelSfx?.('unlock');
  if (!cm.open) cm.showModal();
  cm.scrollTop = 0;
}

function renderCertificateModal(cert) {
  const img = cm.querySelector('img');
  img.src = cert.src;
  img.alt = cert.title;
  pixelateImageSwap(img);
  cm.querySelector('.cert-modal-kind').textContent = cert.category === 'badge' ? 'SKILL BADGE' : 'CREDENTIAL';
  cm.querySelector('.cert-modal-badge').textContent = cert.badge;
  cm.querySelector('h2').textContent = cert.title;
  const metaText = `Issued by ${cert.issuer} · ${cert.date}` + (cert.credentialId ? ` · ${cert.credentialId}` : '');
  cm.querySelector('.cert-modal-meta').textContent = metaText;
  const pdfLink = cm.querySelector('.cert-pdf-link');
  if (cert.pdf) {
    pdfLink.href = cert.pdf;
    pdfLink.hidden = false;
  } else {
    pdfLink.removeAttribute('href');
    pdfLink.hidden = true;
  }
  const verifyLink = cm.querySelector('.cert-verify-link');
  verifyLink.hidden = cert.category !== 'badge';
  const copyBtn = cm.querySelector('.cert-copy-id');
  if (cert.credentialId) {
    copyBtn.hidden = false;
    copyBtn.dataset.credId = cert.credentialId;
    copyBtn.textContent = 'Copy ID';
    copyBtn.classList.remove('is-copied');
  } else {
    copyBtn.hidden = true;
    delete copyBtn.dataset.credId;
  }
  cm.querySelector('.cert-counter').textContent = `${activeCertPos + 1} / ${activeCertList.length}`;
}

function stepCertificateModal(delta) {
  if (!cm.open || activeCertList.length < 2) return;
  activeCertPos = (activeCertPos + delta + activeCertList.length) % activeCertList.length;
  window.playPixelSfx?.('blip');
  renderCertificateModal(activeCertList[activeCertPos]);
}

cm.querySelector('.cert-copy-id').onclick = async () => {
  const btn = cm.querySelector('.cert-copy-id');
  const id = btn.dataset.credId;
  if (!id) return;
  try {
    await navigator.clipboard.writeText(id);
    btn.textContent = 'Copied!';
    btn.classList.add('is-copied');
    window.playPixelSfx?.('switch');
    setTimeout(() => {
      if (btn.dataset.credId === id) {
        btn.textContent = 'Copy ID';
        btn.classList.remove('is-copied');
      }
    }, 1600);
  } catch {}
};

cm.querySelector('.cert-prev').onclick = () => stepCertificateModal(-1);
cm.querySelector('.cert-next').onclick = () => stepCertificateModal(1);
cm.addEventListener('keydown', event => {
  if (!cm.open) return;
  if (event.key === 'ArrowLeft') { event.preventDefault(); stepCertificateModal(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); stepCertificateModal(1); }
});
let certTouchX = 0, certTouchY = 0;
cm.addEventListener('touchstart', event => {
  const touch = event.changedTouches[0];
  certTouchX = touch.clientX; certTouchY = touch.clientY;
}, { passive: true });
cm.addEventListener('touchend', event => {
  if (!cm.open || activeCertList.length < 2) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - certTouchX, dy = touch.clientY - certTouchY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    stepCertificateModal(dx < 0 ? 1 : -1);
  }
}, { passive: true });
cm.addEventListener('close', () => certTrigger?.focus({ preventScroll: true }));

const certCards = certs.map((cert, index) => {
  const el = document.createElement('article');
  el.className = `certificate-card pixel-box variant-${index % 3}`;
  el.dataset.category = cert.category;
  el.style.setProperty('--i', index);
  el.innerHTML = `<div class="cert-media"><img class="cert-preview" src="${cert.src}" alt="${cert.title}" loading="lazy"><span class="cert-chip">${cert.badge}</span><i class="cert-scan" aria-hidden="true"></i></div><div class="cert-info"><svg class="cert-icon" aria-hidden="true"><use href="#i-trophy"/></svg><h3>${cert.title}</h3><p>${cert.issuer} · ${cert.date}</p>${cert.pdf ? '<span class="cert-pdf-tag">PDF ↗</span>' : ''}</div>`;
  el.onclick = event => {
    const rect = el.getBoundingClientRect();
    burst(event.clientX || rect.left + rect.width / 2, event.clientY || rect.top + rect.height / 2);
    openCertificateModal(cert, el);
  };
  el.addEventListener('pointermove', event => {
    if (motionPreference.matches || !finePointer.matches || document.body.classList.contains('motion-paused')) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    el.style.setProperty('--mx', ((x + .5) * 100).toFixed(1) + '%');
    el.style.setProperty('--my', ((y + .5) * 100).toFixed(1) + '%');
    el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-6px)`;
  });
  el.addEventListener('pointerleave', () => {
    el.style.transform = '';
    el.style.removeProperty('--mx');
    el.style.removeProperty('--my');
  });
  cg.append(el);
  return el;
});

const moreBadgesCard = document.createElement('a');
moreBadgesCard.className = 'certificate-card certificate-card-more pixel-box variant-2';
moreBadgesCard.href = 'https://g.dev/muhamadfirmansyah';
moreBadgesCard.target = '_blank';
moreBadgesCard.rel = 'noopener noreferrer';
moreBadgesCard.style.setProperty('--i', certs.length);
moreBadgesCard.innerHTML = `<div class="cert-more-stage"><span class="cert-chip">GOOGLE DEV</span><svg class="cert-more-icon" aria-hidden="true"><use href="#i-code"/></svg><b>g.dev/muhamadfirmansyah</b></div><div class="cert-info"><svg class="cert-icon" aria-hidden="true"><use href="#i-star"/></svg><h3>More in progress</h3><p>View all badges on Google Dev</p><span class="cert-pdf-tag">g.dev ↗</span></div>`;
cg.append(moreBadgesCard);

function applyCertFilter(filter) {
  activeCertFilter = filter;
  window.playPixelSfx?.('blip');
  certToolbar.querySelectorAll('.cert-filter').forEach(btn => {
    const on = btn.dataset.filter === filter;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  let visibleIndex = 0;
  certCards.forEach(card => {
    const match = filter === 'all' || card.dataset.category === filter;
    card.hidden = !match;
    if (match) {
      card.style.setProperty('--i', visibleIndex++);
      card.classList.remove('cert-filter-in');
      void card.offsetWidth;
      card.classList.add('cert-filter-in');
    }
  });
  const showMoreCard = filter === 'all' || filter === 'badge';
  moreBadgesCard.hidden = !showMoreCard;
  if (showMoreCard) {
    moreBadgesCard.style.setProperty('--i', visibleIndex);
    moreBadgesCard.classList.remove('cert-filter-in');
    void moreBadgesCard.offsetWidth;
    moreBadgesCard.classList.add('cert-filter-in');
  }
  certToolbar.querySelector('.cert-meter-value').textContent = `${visibleIndex}/${certs.length}`;
  certToolbar.querySelectorAll('.cert-meter-blocks i').forEach((block, i) => {
    block.classList.toggle('is-dim', i >= visibleIndex);
  });
}
certToolbar.querySelectorAll('.cert-filter').forEach(btn => {
  btn.addEventListener('click', () => applyCertFilter(btn.dataset.filter));
});

$$('.close').forEach(b => b.onclick = () => closeModalSmoothly(b.closest('dialog')));
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d) closeModalSmoothly(d); });
  d.addEventListener('cancel', e => { e.preventDefault(); closeModalSmoothly(d); });
});

// Tactile movement translated from template-porto-pantai-main/useCardTilt.
document.querySelectorAll('.quest-grid article, .photo-frame').forEach(card => {
  card.addEventListener('pointermove', event => {
    if (motionPreference.matches || !finePointer.matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    card.style.transform = `perspective(1000px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});
document.querySelectorAll('.quest-grid article, .certificate-card').forEach(card => {
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', 'Open ' + card.querySelector('h3').textContent);
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      card.click();
    }
  });
});
dots.forEach((dot, i) => dot.setAttribute('aria-label', `Show portrait ${i + 1}`));
document.querySelectorAll('.close').forEach(button => button.setAttribute('aria-label', 'Close dialog'));
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    document.querySelectorAll('.nav nav a').forEach(link => {
      const active = link.hash === '#' + entry.target.id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));
const volumePopover = document.querySelector('.volume-popover');
volume.addEventListener('click', () => {
  volumePopover.classList.toggle('open');
  updateMusicControl();
});
document.addEventListener('click', event => {
  if (volumePopover.classList.contains('open') && !event.target.closest('.nav-tools')) {
    volumePopover.classList.remove('open');
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') volumePopover.classList.remove('open');
});
document.querySelectorAll('.volume-steps button').forEach((button, i) => button.setAttribute('aria-label', `Volume ${(i + 1) * 10}%`));

const photoStage = document.querySelector('.photo-wrap');
let parallaxFrame = 0;
function updateParallax() {
  parallaxFrame = 0;
  photoStage.style.translate = motionPreference.matches || !finePointer.matches
    ? '' : `0 ${Math.min(window.scrollY, 700) * .055}px`;
}
window.addEventListener('scroll', () => {
  if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
}, { passive: true });
motionPreference.addEventListener('change', updateParallax);
audio.addEventListener('pause', () => { reactorRunning = false; });

/* Motion pass 2026-11-27: XP scroll hud, scramble titles, stagger indices, magnetic buttons, pointer parallax. */
const xpHud = document.createElement('div');
xpHud.className = 'xp-hud';
xpHud.setAttribute('aria-hidden', 'true');
xpHud.innerHTML = '<span>XP</span><div class="xp-hud-bar"><i class="xp-hud-fill"></i></div><span class="xp-hud-pct">0%</span>';
document.body.append(xpHud);
const xpFill = xpHud.querySelector('.xp-hud-fill'), xpPct = xpHud.querySelector('.xp-hud-pct');
const scrollTimelineSupported = CSS.supports('animation-timeline: scroll()');
let xpFrame = 0;
function updateXpHud() {
  xpFrame = 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = max > 0 ? Math.min(1, scrollY / max) : 0;
  xpPct.textContent = Math.round(progress * 100) + '%';
  if (!scrollTimelineSupported || motionPreference.matches) xpFill.style.height = (progress * 100).toFixed(1) + '%';
}
addEventListener('scroll', () => { if (!xpFrame) xpFrame = requestAnimationFrame(updateXpHud); }, { passive: true });
addEventListener('resize', () => { if (!xpFrame) xpFrame = requestAnimationFrame(updateXpHud); }, { passive: true });
updateXpHud();

document.querySelectorAll('.quest-grid article').forEach((card, i) => card.style.setProperty('--i', i));
document.querySelectorAll('.certificate-card').forEach((card, i) => card.style.setProperty('--i', i));

const SCRAMBLE_GLYPHS = '▓▒░#%&@$01<>*+=';
function scrambleTitle(el) {
  if (motionPreference.matches) return;
  const entries = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node; while ((node = walker.nextNode())) if (node.data.trim()) entries.push({ node, text: node.data });
  if (!entries.length) return;
  const total = entries.reduce((sum, entry) => sum + entry.text.length, 0);
  const start = performance.now(), duration = 650;
  const tick = now => {
    const progress = Math.min(1, (now - start) / duration);
    let budget = Math.floor(progress * total);
    entries.forEach(entry => {
      const taken = Math.min(entry.text.length, budget); budget -= taken;
      let out = entry.text.slice(0, taken);
      for (let i = taken; i < entry.text.length; i++) out += entry.text[i] === ' ' ? ' ' : SCRAMBLE_GLYPHS[Math.random() * SCRAMBLE_GLYPHS.length | 0];
      entry.node.data = out;
    });
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const scrambleTargets = document.querySelectorAll('.about h2, .section-title h2, .contact h2');
scrambleTargets.forEach(el => el.classList.add('scramble'));
const scrambleObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  scrambleObserver.unobserve(entry.target);
  scrambleTitle(entry.target);
}), { threshold: .6 });
scrambleTargets.forEach(el => scrambleObserver.observe(el));

document.querySelectorAll('.actions a, .save-btn, .music-badge').forEach(button => {
  button.classList.add('magnetic');
  button.addEventListener('pointermove', event => {
    if (motionPreference.matches || !finePointer.matches) return;
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    button.style.transform = `translate(${(x * .18).toFixed(1)}px, ${(y * .22).toFixed(1)}px)`;
  });
  button.addEventListener('pointerleave', () => { button.style.transform = ''; });
});

const heroStage = document.querySelector('.hero');
const parallaxSticker = document.querySelector('.photo-sticker');
const parallaxReactor = document.querySelector('.beat-reactor');
let heroParallaxFrame = 0, heroPx = 0, heroPy = 0;
heroStage.addEventListener('pointermove', event => {
  if (motionPreference.matches || !finePointer.matches) return;
  const rect = heroStage.getBoundingClientRect();
  heroPx = (event.clientX - rect.left) / rect.width - .5;
  heroPy = (event.clientY - rect.top) / rect.height - .5;
  if (!heroParallaxFrame) heroParallaxFrame = requestAnimationFrame(() => {
    heroParallaxFrame = 0;
    parallaxSticker.style.translate = `${(heroPx * 14).toFixed(1)}px ${(heroPy * 10).toFixed(1)}px`;
    parallaxReactor.style.translate = `${(heroPx * -10).toFixed(1)}px ${(heroPy * -8).toFixed(1)}px`;
  });
});
heroStage.addEventListener('pointerleave', () => {
  parallaxSticker.style.translate = '';
  parallaxReactor.style.translate = '';
});

/* Back-to-top visibility + modal image pixel-in. */
const backToTop = $('#backToTop');
if (backToTop) {
  const syncBackToTop = () => { backToTop.hidden = window.scrollY < 450; };
  window.addEventListener('scroll', syncBackToTop, { passive: true });
  syncBackToTop();
  backToTop.addEventListener('click', () => {
    window.playPixelSfx?.('blip');
    if (typeof window.navigateToSection === 'function') {
      window.navigateToSection($('#home'), '#home');
    } else {
      window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth' });
    }
  });
}

function pixelateImageSwap(img) {
  if (!img) return;
  img.classList.remove('img-pixel-in');
  void img.offsetWidth;
  img.classList.add('img-pixel-in');
}
quest.addEventListener('toggle', () => { if (quest.open) pixelateImageSwap(quest.querySelector('.project-preview img')); });
cm.addEventListener('toggle', () => { if (cm.open) pixelateImageSwap(cm.querySelector('img')); });
