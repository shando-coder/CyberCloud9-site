/* Pupil-only API client. Administration credentials never belong in this file. */
'use strict';
window.CyberProgress = class {
  constructor(module, restore) {
    this.module=module; this.restore=restore; this.code='DEMO-001'; this.ready=false;
    this.banner=document.createElement('section');
    this.banner.setAttribute('aria-label','Progress saving');
    this.banner.style.cssText='padding:12px 20px;border-bottom:2px solid #75618e;background:#f4f1fa;color:#28203e;font:1rem/1.5 system-ui';
    this.label=document.createElement('span');this.label.setAttribute('role','status');
    this.button=document.createElement('button');this.button.type='button';this.button.style.marginLeft='12px';
    this.banner.append(this.label,this.button);document.querySelector('header').after(this.banner);
    this.button.onclick=()=>this.recover();
    window.addEventListener('online',()=>{if(this.pending&&!this.conflict)this.flush();});
    window.addEventListener('pagehide',()=>this.flush());
    window.addEventListener('beforeunload',e=>{if(this.pending){e.preventDefault();e.returnValue='';}});
  }
  key(){return 'cyberscot-online-v1/'+this.code+'/'+this.module;}
  localKey(){return this.module==='ready'?'cyberscot-ready-v02/'+this.code:'cyberscot-inbox-v02:'+this.code;}
  status(text,action=''){this.label.textContent=text;this.button.textContent=action;this.button.hidden=!action;this.button.style.display=action?'inline-block':'none';}
  remember(){try{localStorage.setItem(this.key(),JSON.stringify({document:this.document,version:this.version,pending:this.pending||null,conflict:this.conflict}));return true;}catch{return false;}}
  async request(method,body){
    const r=await fetch('https://cyberscot-progress-api.iain-shand.workers.dev/progress',{
      method,headers:{Authorization:'Bearer '+this.code,...(body?{'Content-Type':'application/json'}:{})},
      cache:'no-store',...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(12000)
    });
    if(!r.ok){const e=new Error('Progress request failed');e.status=r.status;throw e;}
    return r.json();
  }
  async open(code,local,empty){
    clearTimeout(this.timer);
    if(this.inflight)await this.inflight;
    this.code=code;this.empty=empty;this.pending=null;this.conflict=false;this.ready=false;
    if(code==='DEMO-001'){this.status('DEMO-001: practice is saved on this device only.');return local;}
    this.status('Opening your online progress…');
    let cache;try{cache=JSON.parse(localStorage.getItem(this.key()));}catch{}
    try{
      const remote=await this.request('GET');
      if(!Number.isSafeInteger(remote.version)||!remote.data||typeof remote.data!=='object'||Array.isArray(remote.data))throw Error('Invalid record');
      this.document=remote.data;this.version=remote.version;this.ready=true;
      if(cache?.pending){
        this.pending=cache.pending;
        if(cache.conflict||cache.version!==remote.version){this.conflict=true;this.status('Another session saved newer progress. Your unsaved work is kept on this device.','Load latest online progress');}
        else {this.status('Restoring unsaved work from this device…');this.timer=setTimeout(()=>this.flush(),0);}
        this.remember();return this.pending;
      }
      this.remember();
      const saved=this.document.cyberscotV02?.[this.module];
      this.status('Online progress restored for '+code+'. Changes save automatically.');
      // Unrelated connection-test data is preserved but is never treated as mission state.
      return saved || local || empty();
    }catch(e){
      this.document=cache?.document||{};this.version=cache?.version;this.pending=cache?.pending;
      this.status(e.status===401||e.status===403||e.status===404?'Code not recognised by the online service. Check the code with your teacher.':'Could not connect. Your work stays on this device until you reconnect.','Reconnect');
      return this.pending||local||empty();
    }
  }
  save(value){
    if(this.code==='DEMO-001')return;
    this.pending=JSON.parse(JSON.stringify(value));
    const kept=this.remember();
    if(this.conflict){this.status('Newer progress exists online. Your current work '+(kept?'is kept on this device.':'is only in this open page.'),'Load latest online progress');return;}
    if(!this.ready){this.status('Not saved online. '+(kept?'Your work is kept on this device.':'Keep this page open.'),'Reconnect');return;}
    this.status('Saving online…');clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),450);
  }
  flush(){
    if(this.inflight)return this.inflight;
    if(!this.ready||!this.pending||this.conflict)return Promise.resolve();
    this.inflight=this.send().finally(()=>{this.inflight=null;});return this.inflight;
  }
  async send(){
    while(this.pending&&!this.conflict){
      const draft=this.pending;
      const data={...this.document,cyberscotV02:{...this.document.cyberscotV02,[this.module]:draft}};
      try{
        await this.request('PUT',{data,version:this.version});
        // Read back: the service's PUT response need not contain the new version.
        const remote=await this.request('GET');
        if(JSON.stringify(remote.data)!==JSON.stringify(data)){
          this.conflict=true;this.remember();this.status('Progress changed in another session. Your work is kept here.','Load latest online progress');return;
        }
        this.document=remote.data;this.version=remote.version;
        if(this.pending===draft)this.pending=null;
        this.remember();this.status(this.pending?'Saving online…':'Saved online. You can resume on another device with your pupil code.');
      }catch(e){
        this.conflict=e.status===409;this.remember();
        this.status(this.conflict?'Another session saved newer progress. Your work is kept on this device.':'Not saved online. Keep this page open or reconnect to retry.',this.conflict?'Load latest online progress':'Retry save');return;
      }
    }
  }
  async recover(){
    if(this.conflict){
      if(!confirm('Load the latest online progress? Your unsaved version will be kept as a recovery copy on this device. It will not overwrite the online record.'))return;
      try{
        const remote=await this.request('GET');
        if(this.pending)localStorage.setItem(this.key()+'/recovery/'+Date.now(),JSON.stringify(this.pending));
        this.document=remote.data;this.version=remote.version;this.pending=null;this.conflict=false;this.ready=true;this.remember();
        const value=remote.data.cyberscotV02?.[this.module]||this.empty();
        localStorage.setItem(this.localKey(),JSON.stringify(value));this.restore(value);
        this.status('Latest online progress restored. You can continue.');
      }catch{this.status('Could not load the latest progress. Your work is still kept here.','Load latest online progress');}
    }else if(this.ready){await this.flush();}
    else{
      // A record that was never opened online has no safe version to overwrite.
      const draft=this.pending;
      const value=await this.open(this.code,draft||this.empty(),this.empty);
      this.restore(value);
      if(this.ready&&draft&&!this.conflict){this.pending=draft;this.conflict=true;this.status('Connected. Review the latest online record before continuing; your offline work is kept here.','Load latest online progress');}
    }
  }
};
