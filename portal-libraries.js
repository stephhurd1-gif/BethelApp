// Bethel Documents & Forms. Load at the bottom of members.html and admin.html, after Firebase.
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
const endpoint='https://us-central1-bethelapp-f2d4e.cloudfunctions.net/bethelDocuments';
const auth=getAuth(), staff=!!document.getElementById('admin-screen');
const make=(tag,content,cls)=>{
  const el=document.createElement(tag);
  if(content!==undefined)el.textContent=content;
  if(cls)el.className=cls;
  return el;
};
function button(text,fn,primary=false){
  const b=make('button',text,primary?'primary':'');
  b.type='button';b.onclick=fn;return b;
}
function field(caption,el){const l=make('label',caption);l.append(el);return l}
function input(value='',maxLength=100,required=true,type='text'){
  const el=make(type==='paragraph'?'textarea':'input');
  if(type!=='paragraph')el.type=type;
  el.maxLength=maxLength;el.value=value;el.required=required;
  return el;
}
function check(text,selected=false){
  const el=input('',1,false,'checkbox');el.checked=selected;
  const label=make('label',undefined,'check');label.append(el,document.createTextNode(text));return {el,label}
}
const style=make('style',`
#dashboard:has(#documents-launch){grid-template-columns:repeat(2,minmax(0,1fr))}
@media(max-width:760px){#dashboard:has(#documents-launch){grid-template-columns:1fr}}
#bethel-docs{width:min(760px,95vw);max-height:90dvh;border:1px solid #655371;border-radius:20px;background:#0c141d;color:#f6f8fc;padding:0;box-shadow:0 24px 80px #0009;font:16px/1.5 system-ui;overflow:auto;color-scheme:dark}
#bethel-docs::backdrop{background:#000b}
#bethel-docs *{box-sizing:border-box;overflow-wrap:anywhere}
#bethel-docs header{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(120deg,#33173e,#132433);padding:18px}
#bethel-docs h2,#bethel-docs h3{color:#fff;margin:0 0 5px;font-size:1.2rem;line-height:1.3}
#bethel-docs h2{font-size:1.4rem}
#bethel-docs p{white-space:pre-wrap;margin:6px 0;color:#c9d4e0}
#bethel-docs .view{padding:18px;display:grid;gap:14px}
#bethel-docs article,#bethel-docs fieldset{border:1px solid #3c4b5b;border-radius:14px;padding:15px;background:#15212c;margin:0;min-width:0}
#bethel-docs .row{display:flex;gap:9px;flex-wrap:wrap}
#bethel-docs a{color:#f7bf5b;font-weight:bold;padding:10px 0}
#bethel-docs button{border:1px solid #51616e;border-radius:10px;background:#233342;color:white;font:700 14px/1.4 system-ui;min-height:44px;padding:10px 14px;cursor:pointer}
#bethel-docs .primary{background:#f7bf5b;color:#19101c;border-color:transparent}
#bethel-docs button:hover{filter:brightness(1.14)}
#bethel-docs :focus-visible{outline:3px solid #ffcf79;outline-offset:2px}
#bethel-docs small{display:block;font-size:.8rem;color:#ffd58b;font-weight:700;margin-bottom:6px}
#bethel-docs label{display:grid;gap:5px;font-weight:650;margin:12px 0}
#bethel-docs input,#bethel-docs textarea,#bethel-docs select{color:#fff;background:#080f16;border:1px solid #607080;border-radius:8px;min-height:44px;font:16px system-ui;padding:10px;width:100%;min-width:0}
#bethel-docs textarea{min-height:110px}
#bethel-docs label.check{display:flex;gap:8px;align-items:center}
#bethel-docs input[type=checkbox]{min-height:0;width:20px;height:20px}
#bethel-docs .message:not(:empty){position:sticky;top:0;padding:12px 18px;background:#412c22;color:#ffe8bc;z-index:1}
#bethel-docs [inert]{opacity:.6}
#bethel-docs header button{flex-shrink:0;white-space:nowrap}
#bethel-docs header h2{min-width:0}
#bethel-docs .view,#bethel-docs form,#bethel-docs form>*{min-width:0;max-width:100%}
#bethel-docs label,#bethel-docs label.check{color:#f2edf7!important;font-weight:600;font-size:15px;line-height:1.45}
#bethel-docs input,#bethel-docs textarea,#bethel-docs select,#bethel-docs option{color:#fff!important;background-color:#080f16!important;border-color:#758392!important}
#bethel-docs input::placeholder,#bethel-docs textarea::placeholder{color:#b5bfce!important;opacity:1}
#bethel-docs input[type=checkbox]{flex:0 0 20px;margin:0}
#bethel-docs button:focus-visible,#bethel-docs input:focus-visible,#bethel-docs select:focus-visible,#bethel-docs textarea:focus-visible{outline:3px solid #ffcf79!important;outline-offset:2px}
@media(max-width:520px){#bethel-docs header,#bethel-docs .view{padding:14px}#bethel-docs header h2{font-size:1.18rem}#bethel-docs fieldset{padding:10px}}

`);
document.head.append(style);
const dlg=make('dialog');dlg.id='bethel-docs';dlg.setAttribute('aria-labelledby','docs-title');
const header=make('header'),title=make('h2','Documents & Forms'),msg=make('div','','message'),view=make('div','','view');
title.id='docs-title';title.tabIndex=-1;msg.setAttribute('role','status');
header.append(title,button('Close',()=>dlg.close()));dlg.append(header,msg,view);document.body.append(dlg);
let epoch=0;
function clear(){epoch++;view.replaceChildren();msg.textContent='';view.inert=false}
dlg.onclose=clear;
onAuthStateChanged(auth,()=>{if(dlg.open)dlg.close();clear()});
function row(...items){const box=make('div',undefined,'row');box.append(...items);return box}
function page(name,...items){
  title.textContent=name;msg.textContent='';view.replaceChildren(...items);dlg.scrollTop=0;title.focus();
}
function run(work){
  if(view.inert)return;
  const owner=auth.currentUser,seq=++epoch;
  view.inert=true;msg.textContent='Working…';
  const valid=()=>seq===epoch && dlg.open && owner===auth.currentUser;
  const request=async(action,params={})=>{
    if(!owner||!valid())throw Error('Please sign in again.');
    const token=await owner.getIdToken();
    if(!valid())throw Error('Account changed.');
    const response=await fetch(endpoint,{method:'POST',cache:'no-store',headers:{
      Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,...params})});
    const data=await response.json().catch(()=>({}));
    if(!valid())throw Error('Account changed.');
    if(!response.ok||!data.success)throw Error(data.error||'Unable to complete your request.');
    return data;
  };
  Promise.resolve().then(()=>work(request)).catch(err=>{if(valid())msg.textContent=err.message||'Please try again.'})
    .finally(()=>{if(valid()){view.inert=false;if(msg.textContent==='Working…')msg.textContent='';if(msg.textContent)dlg.scrollTop=0}});
}
const idOf=t=>({id:t.id,version:t.version});
function download(t){
  run(async request=>{
    const {attachment}=await request(staff?'preview':'download',idOf(t));
    const blob=new Blob([Uint8Array.from(atob(attachment),c=>c.charCodeAt(0))],{type:t.extension==='docx'?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'application/pdf'});
    const a=make('a');a.href=URL.createObjectURL(blob);
    a.download=(t.title.replace(/[^a-z0-9 _-]/gi,'').trim()||'Bethel')+'.'+(t.extension==='docx'?'docx':'pdf');
    dlg.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  })
}
function list(){
  run(async request=>{
    const {items}=await request(staff?'manage':'list');
    const tools=row(button('Refresh',list));
    if(staff)tools.prepend(button('New document or form',()=>edit(),true),button('Submissions',inbox));
    const search=input('',100,false,'search'),results=make('div');
    function filter(){
      results.replaceChildren();
      for(const t of items.filter(t=>[t.title,t.description,t.category].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))){
        const box=make('article');box.style.marginBottom='12px';
        const state=staff?' · '+(t.archived?'Archived':t.published?'Published':'Draft'):'';
        box.append(make('small',t.category+state),make('h3',t.title),make('p',t.description));
        const actions=row();
        if(t.download)actions.append(button(t.extension==='docx'?'Download Word file':'Download PDF',()=>download(t)));
        if(t.link){
          const a=make('a',(staff?'Check form':'Complete online')+' ↗');
          a.href=t.link;a.target='_blank';a.rel='noopener noreferrer';actions.append(a);
          box.append(make('p','Opens '+new URL(t.link).hostname+' in a new tab. Responses go to the form owner.'));
        }
        if(!staff&&t.fields.length)actions.append(button('Complete online',()=>fill(t),true));
        if(staff){
          if(!t.archived)actions.append(button('Edit',()=>edit(t),true));
          actions.append(button(t.archived?'Restore as draft':'Archive',()=>{
            if(!t.archived&&!confirm('Remove this item from the portal? Previous responses will be kept.'))return;
            run(async request=>{await request(t.archived?'restore':'archive',idOf(t));page('Saved',make('p',t.archived?'Restored as a draft.':'Archived.'),button('Back to library',list))});
          }));
        }
        box.append(actions);results.append(box);
      }
      if(!results.childElementCount)results.append(make('p',items.length?'No matches.':'No documents or forms available yet.'));
    }
    search.oninput=filter;filter();page('Documents & Forms',tools,field('Find a document or form',search),results);
  })
}
function edit(t={fields:[]}) {
  const form=make('form'),name=input(t.title),category=input(t.category,60),description=input(t.description,800,false,'paragraph');
  const destination=make('select');
  destination.add(new Option('Select a library',''));
  destination.add(new Option('Financial Requests','Finance'));
  destination.add(new Option('General Submissions','Responses'));
  destination.value=t.destination||'';destination.required=true;destination.disabled=!!t.id;
  const file=input('',100,false,'file');file.accept='.pdf,.docx';
  const remove=check('Remove the existing download'),publish=check('Publish to all approved members',t.published);
  form.append(field('Title',name),field('Category',category),field('Description',description),
    field('Where should portal responses be stored?',destination),
    make('p','Choose Financial Requests for check requests and other financial forms. This choice stays with the listing, even if you start with a download only. External links keep responses with the provider.'),
    field(t.download?'Replace download (PDF or DOCX, up to 4 MB)':'Download (optional PDF or DOCX, up to 4 MB)',file));
  if(t.download)form.append(remove.label);
  const link=input(t.link,2048,false,'url'),reviewers=input((t.reviewers||[]).join(', '),3200,false);
  link.placeholder='https://…';
  reviewers.placeholder='Staff email addresses, separated by commas';
  const fields=make('div');
  function add(x={required:true}){
    if(fields.childElementCount>=25){msg.textContent='Maximum 25 questions.';return}
    const box=make('fieldset'),label=input(x.label),type=make('select'),required=check('Required',x.required);
    for(const [v,n] of [['text','Short answer'],['paragraph','Long answer'],['amount','Amount'],['date','Date'],['email','Email']])type.add(new Option(n,v));
    type.value=x.type||'text';
    box.append(field('Question',label),field('Answer type',type),required.label,row(
      button('Move up',()=>{const prev=box.previousElementSibling;if(prev)fields.insertBefore(box,prev)}),
      button('Remove question',()=>box.remove())));
    box.read=()=>({label:label.value,type:type.value,required:required.el.checked});fields.append(box);
  }
  t.fields.forEach(add);
  form.append(make('h3','Existing online form'),field('Respondent link (optional)',link),
    make('p','Use Microsoft Forms, Google Forms or Jotform. Check who can respond and review answers in that service.'),
    make('h3','Build a form in the portal'),make('p','Leave the link blank to use these questions. For a download only, skip both options.'),fields,
    button('Add question',()=>add()),field('Portal submission reviewers',reviewers),
    make('p','Use active Bethel staff accounts. Only assigned staff can open this form’s portal submissions, including earlier ones. Include yourself if you need access.'),
    publish.label);
  const save=make('button','Save','primary');save.type='submit';form.append(row(save,button('Cancel',list)));
  form.onsubmit=e=>{
    e.preventDefault();
    run(async request=>{
      const f=file.files[0];
      if(f&&f.size>4194304)throw Error('Choose a file up to 4 MB.');
      if(f&&remove.el.checked)throw Error('Choose either replace or remove.');
      const attachment=f?await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onerror=()=>reject(Error('Unable to read this file.'));
        reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(f);
      }):null;
      await request('save',{...idOf(t),title:name.value,category:category.value,description:description.value,
        destination:destination.value,link:link.value.trim(),reviewers:reviewers.value.split(',').map(v=>v.trim()).filter(Boolean),
        fields:Array.from(fields.children,x=>x.read()),attachment,extension:f?.name.split('.').pop().toLowerCase(),unlink:remove.el.checked,published:publish.el.checked});
      page('Saved',make('p',publish.el.checked?'Published to approved members.':'Saved as a private draft.'),button('Back to library',list,true));
    })
  };
  page(t.id?'Edit resource':'New resource',form);
}
function fill(t){
  const form=make('form');
  form.append(make('p',t.description),make('p','Your account ID and email are saved with your answers for review by assigned staff. Do not enter passwords, card or bank details.'));
  const inputs=t.fields.map(q=>{
    const el=input('',q.type==='paragraph'?3000:250,q.required,q.type==='amount'?'text':q.type);
    if(q.type==='amount'){el.inputMode='decimal';el.placeholder='0.00'}
    form.append(field(q.label+(q.required?' *':''),el));return el;
  });
  const submit=make('button','Submit form','primary');submit.type='submit';
  form.append(row(submit,button('Back to library',list)));
  form.onsubmit=e=>{
    e.preventDefault();
    run(async request=>{
      const result=await request('submit',{...idOf(t),values:inputs.map(i=>i.value)});
      page('Form received',make('p','Save this reference for your records.'),make('strong',result.reference),button('Back to library',list,true));
    });
  };
  page(t.title,form);
}
function inbox(){
  run(async request=>{
    const {items}=await request('inbox');page('Assigned submissions',button('Refresh',inbox));
    if(!items.length)view.append(make('p','No portal submissions are assigned to you. Responses to linked forms stay with the form provider.'));
    for(const x of items)view.append(button(x.title+' · '+new Date(x.when).toLocaleString('en-US',{timeZone:'America/New_York'})+' ET · '+x.id.slice(0,8),()=>run(async read=>{
      const {receipt:r}=await read('review',{id:x.id,form:x.form});
      page(r.title,button('Back to submissions',inbox),make('p',r.submitter.email+' · '+new Date(r.submitted).toLocaleString()),make('small',r.reference));
      for(const q of r.answers){const box=make('article');box.append(make('strong',q.label),make('p',q.value||'—'));view.append(box)}
    })));
  })
}
function launch(){if(!dlg.open){dlg.showModal();list()}}
if(staff){
  const menu=document.querySelector('#admin-screen .admin-menu-bar');
  if(menu){
    const open=button('Assigned submissions',()=>{if(!dlg.open){dlg.showModal();inbox()}});
    open.className='admin-menu-button';menu.append(open);
  }
  const target=document.querySelector('[data-tab="approvals"]');
  if(target){
    const b=button('Documents & Forms',launch);
    b.className='tab admin-dropdown-item';b.style.display='none';target.after(b);
    const mirror=()=>{b.style.display=target.style.display};
    new MutationObserver(mirror).observe(target,{attributes:true,attributeFilter:['style']});mirror();
  }
}else{
  const dash=document.getElementById('dashboard');
  if(dash){
    const a=make('a');a.id='documents-launch';a.href='#documents';a.setAttribute('aria-haspopup','dialog');
    a.append(make('strong','Documents & Forms →'),make('small','Download resources or complete a form online.'));
    a.onclick=e=>{e.preventDefault();launch()};dash.append(a);
  }
}
