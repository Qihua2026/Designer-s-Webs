const themeButton=document.querySelector('.theme-toggle');
function applyTheme(theme){
  const dark=theme==='dark';
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.querySelector('meta[name="theme-color"]').content=dark?'#1d1e22':'#f6f4f2';
  themeButton.setAttribute('aria-pressed',String(dark));
  themeButton.title=dark?'Switch to light theme':'Switch to dark theme';
}
applyTheme(document.documentElement.dataset.theme);
themeButton.addEventListener('click',()=>{
  const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
  applyTheme(theme);
  try{localStorage.setItem('design-atlas-theme',theme)}catch{}
});
window.addEventListener('storage',event=>{
  if(event.key==='design-atlas-theme'||event.key===null)applyTheme(event.newValue==='dark'?'dark':'light');
});
const STORAGE_KEY='design-atlas-saved';
const onlySaved=document.body.dataset.page==='favorites';
const validSaved=value=>new Set(Array.isArray(value)?value.filter(id=>sites.some(s=>s.id===id)):[]);
let saved=new Set();
function readSaved(){try{saved=validSaved(JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'))}catch{}}
readSaved();
// Local-file origins can isolate storage by filename. Carry bookmarks between our pages.
if(location.protocol==='file:'){
  const url=new URL(location.href);
  if(url.searchParams.has('saved')){
    try{saved=validSaved(JSON.parse(url.searchParams.get('saved')));localStorage.setItem(STORAGE_KEY,JSON.stringify([...saved]))}catch{}
    url.searchParams.delete('saved');
    try{history.replaceState(null,'',url.href)}catch{}
  }
}
const selectedCategories=new Set();
let favoritesSelected=false;
const $=s=>document.querySelector(s);let toastTimer;
function notify(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2200)}
function render(){const term=($('#search')?.value || '').trim().toLowerCase();const savedOnly=onlySaved||favoritesSelected;const filtered=sites.filter(s=>(!selectedCategories.size||[s.category,...(s.additionalCategories||[])].some(category=>selectedCategories.has(category)))&&(!savedOnly||saved.has(s.id))&&[s.name,s.category,s.contentType,s.description].join(' ').toLowerCase().includes(term));$('#collection').innerHTML=filtered.map(s=>`<article class="site">${s.paid?`<span class="paid-tag" title="${s.pricingNote}" aria-label="Paid plan available">Paid</span>`:''}<${s.url?'a':'div'} class="site-art logo-cover ${s.art}" ${s.url?`href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${s.name} (opens in a new tab)"`:`role="img" aria-label="${s.name} cover artwork; link unverified"`}>${s.logo?`<span class="site-logo-frame"><img class="site-logo" src="${s.logo}" alt="" width="96" height="96" loading="lazy"></span>`:`<span class="logo-placeholder" aria-hidden="true">${s.name}</span>`}<span class="cover-name">${s.name}</span></${s.url?'a':'div'}><div class="site-info"><div>${s.description?`<p>${s.description}</p>`:''}<div class="site-meta"><span class="category-tag">${s.category}</span><span class="category-tag">${s.contentType}</span>${s.url?'':'<span class="link-pending">Link unverified</span>'}</div></div><button class="save" data-id="${s.id}" aria-label="${saved.has(s.id)?'Unsave':'Save'} ${s.name}" aria-pressed="${saved.has(s.id)}"><svg class="save-icon" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11.46 3.9Q12 2.8 12.54 3.9L14.5 7.87Q14.78 8.43 15.4 8.52L19.78 9.16Q21 9.34 20.12 10.2L16.95 13.29Q16.5 13.73 16.61 14.35L17.36 18.71Q17.57 19.93 16.48 19.35L12.56 17.29Q12 17 11.44 17.29L7.52 19.35Q6.43 19.93 6.64 18.71L7.39 14.35Q7.5 13.73 7.05 13.29L3.88 10.2Q3 9.34 4.22 9.16L8.6 8.52Q9.22 8.43 9.5 7.87Z"/></svg></button></div></article>`).join('');$('#result-count').textContent=`${filtered.length} ${filtered.length===1?'site':'sites'}`;$('#empty').hidden=filtered.length>0;$('#empty h3').textContent=savedOnly?(saved.size?'No saved sites found':'No saved sites yet'):'No sites found';
$('#empty p').textContent=savedOnly?(saved.size?'Try another word, or clear search to see your saved sites.':'Tap a star. Keep a little inspiration for later.'):'Try another word, or clear filters to see all sites.';
const clear=$('#clear');if(clear)clear.hidden=!term&&!selectedCategories.size&&!favoritesSelected;
if(onlySaved){$('#reset').hidden=!term;clear.textContent='Clear search';}
document.querySelectorAll('[data-filter]').forEach(b=>{const filter=b.dataset.filter;
  const count=filter==='ALL'?sites.length:filter==='FAVORITES'?saved.size:sites.filter(site=>site.category===filter||site.additionalCategories?.includes(filter)).length;
  b.querySelector('.filter-count').textContent=count;
  const active=b.dataset.filter==='ALL'?(!favoritesSelected&&!selectedCategories.size):b.dataset.filter==='FAVORITES'?favoritesSelected:selectedCategories.has(b.dataset.filter);b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)})}
$('#collection').addEventListener('click',e=>{const b=e.target.closest('.save');if(!b)return;const id=b.dataset.id;const adding=!saved.has(id);adding?saved.add(id):saved.delete(id);let persisted=true;try{localStorage.setItem(STORAGE_KEY,JSON.stringify([...saved]))}catch{persisted=false}render();const nextButton=document.querySelector(`[data-id="${id}"]`)||document.querySelector('.save')||$('#search')||document.querySelector('[data-filter="FAVORITES"]');nextButton.focus();notify((adding?'Saved':'Removed from saved sites')+(persisted?'':' · Changes could not be stored and may be lost on refresh'))});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  if(filter==='ALL'||filter==='FAVORITES'){
    selectedCategories.clear();
    favoritesSelected=filter==='FAVORITES';
    if($('#search')) $('#search').value='';
  }else{
    favoritesSelected=false;
    if(selectedCategories.has(filter))selectedCategories.delete(filter);
    else selectedCategories.add(filter);
  }
  render();
}));
$('#search')?.addEventListener('input',render);function reset(){selectedCategories.clear();favoritesSelected=false;if($('#search')) $('#search').value='';render()}const clearButton=$('#clear');if(clearButton)clearButton.addEventListener('click',reset);$('#reset').addEventListener('click',reset);
if(!onlySaved)for(const mode of ['grid','list'])$('#'+mode+'-view').addEventListener('click',()=>{$('#collection').classList.toggle('list',mode==='list');for(const m of ['grid','list']){$('#'+m+'-view').classList.toggle('active',m===mode);$('#'+m+'-view').setAttribute('aria-pressed',m===mode)}});
document.addEventListener('keydown',e=>{if($('#search') && e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#search').focus()}if(e.key==='Escape'&&document.activeElement===$('#search')){if($('#search')) $('#search').value='';render();$('#search').blur()}});
document.addEventListener('click',e=>{
  if(location.protocol!=='file:')return;
  const link=e.target.closest('a[href]');
  if(!link)return;
  const url=new URL(link.getAttribute('href'),location.href);
  if(url.protocol!=='file:'||new URL('.',url).href!==new URL('.',location.href).href||!['index.html','favorites.html','preview.html','favorites-preview.html'].includes(url.pathname.split('/').pop()))return;
  if(link.getAttribute('href').startsWith('#'))return;
  url.searchParams.set('saved',JSON.stringify([...saved]));
  link.href=url.href;
});
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY||e.key===null){readSaved();render()}});
window.addEventListener('pageshow',e=>{if(e.persisted){readSaved();render()}});
render();
