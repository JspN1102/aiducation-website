// 和詩人實時語音對談 · 內測中: an explanation dialog only (teachers + 試用帳號).
// It never opens the microphone and calls no speech service.
import {betaBody} from './beta-features.mjs?v=20261209-trial4';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CLOSE='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

export function openPoetCallPreview({poet='詩人',avatar='',audience='pupil',opener=null}={}){
 document.querySelector('.poet-call-dialog')?.remove();
 const dialog=document.createElement('dialog');
 dialog.className='poet-call-dialog';dialog.setAttribute('aria-labelledby','poet-call-title');
 dialog.innerHTML=`<div class="poet-call-head"><div class="poet-call-title"><h2 id="poet-call-title">和${esc(poet)}實時語音對談</h2><span class="beta-chip">內測中</span></div><button type="button" class="poet-call-close" data-close aria-label="關閉">${CLOSE}</button></div><div class="beta-body">${betaBody('poetCall',{audience,poet,avatar})}</div><div class="poet-call-actions"><button type="button" class="poet-call-ok" data-close>知道了</button></div>`;
 const close=()=>{if(dialog.open)dialog.close();else finish();};
 const finish=()=>{dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true});};
 dialog.addEventListener('close',finish);
 dialog.addEventListener('click',event=>{if(event.target.closest('[data-close]')||event.target===dialog)close();});
 document.body.append(dialog);
 try{dialog.showModal();}catch{dialog.setAttribute('open','');}
 dialog.querySelector('.poet-call-ok')?.focus({preventScroll:true});
 return dialog;
}
