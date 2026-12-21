// Only editorial text is replaceable. Never interpret a replacement as markup.
(() => {
 const script=document.currentScript, scope=script.dataset.page;
 const allowed='.intro h1,.intro p,.intro a,.routes h2,.routes p,.routes a,.pupil-entry h2,.pupil-entry p:not([role]),.pupil-entry button,.bay-cover :is(small,h1,p,blockquote,a),.route-strip p,.route-strip b,.activity>h1,.activity>h2,.activity>p:not([role]),.activity>a.btn,.itinerary>p,.fghead h1,.coach p,.extension>p:not([role]),.fgwin h2,.fgwin p,.fgwin p b,.cards .card li,#view>p:not([role]):not(#sync)';
 const valid=(s)=>typeof s==='string'&&s.trim()&&s.length<=700;
 function find(root,fn){
  const walk=el=>{if(el.closest('form,.access,.harbour3,#record,[contenteditable],.phone,#decision,textarea'))return;
   [...el.childNodes].forEach(t=>{if(t.nodeType===3&&valid(t.data)&&!/[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}/i.test(t.data))fn(t,el,t.data.trim())})};
  if(root.matches?.(allowed))walk(root);
  root.querySelectorAll?.(allowed).forEach(walk)
 }
 if(script.dataset.catalog==='yes'){window.collectWording=find;return}
 const url=new URL('wording.json',script.src);
 fetch(url,{cache:'no-cache',credentials:'omit'}).then(r=>r.ok?r.json():null).then(file=>{
  const edits=file?.pages?.[scope];
  if(file?.format!==1||!edits||Array.isArray(edits)||typeof edits!=='object')return;
  const originals=new WeakSet();
  function apply(root){
   find(root,(t,el,key)=>{
    if(originals.has(t)||!Object.hasOwn(edits,key)||!valid(edits[key]))return;
    originals.add(t);t.data=t.data.replace(key,()=>edits[key])
   })
  }
  const main=document.querySelector('main');if(!main)return;
  apply(main);
  new MutationObserver(records=>{
   const roots=new Set();
   for(const m of records)for(const node of m.addedNodes){
    const el=node.nodeType===3?node.parentElement:node;
    if(el?.isConnected&&!el.closest?.('.harbour3'))roots.add(el)
   }
   roots.forEach(apply)
  }).observe(main,{childList:true,subtree:true});
 }).catch(()=>{}); // The shipped copy remains available offline.
})();
