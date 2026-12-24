// A self-contained EASE demonstration. No calls to school logs, writers or AI services.
// Totals, drill-downs and exports all use the same simulated attempts and questions.
const ranges = [[1,'今日'],[7,'近 7 日'],[30,'近 30 日'],[0,'全部']];
const topics = ['讀音寫法','詩句意思','詩人生平','日常閒聊'];
const grades = '一二三四五六';
const pageSize = 8;
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = number => number.toLocaleString('zh-HK');
const daysLabel = days => ranges.find(([n])=>n===days)[1];
const classLabel = pupil => pupil.grade + pupil.cls + ' 班 · ' + pupil.classNo + ' 號';
const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>';
const mic = icon('M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8');
const chat = icon('M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 9h10M7 13h6');
const shield = icon('M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5zM12 8v4m0 4v.1');
const download = icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5');
// These examples are already reviewed. As in the teacher view, no unshared
// text is present. "qr" includes both excerpts, "q" only the pupil's words,
// and "" only the category. An unreviewed question has no teacher-facing flag.
const examples = [
  {days:0, time:'09:42', share:'qr', kind:'罵人粗口', reason:'學生聽不明白時用了侮辱字眼，請了解他遇到的困難。',
   question:'你係咪白痴㗎？我都話聽唔明囉！',
   reply:'我可以說慢一點。你可以說：「請再說一次，好嗎？」',
   next:'示範怎樣用普通話禮貌地請人重複，讓學生試說一次。'},
  {days:1, time:'16:28', share:'q', kind:'罵人粗口', reason:'學生多次練習後仍感到沮喪，用粗言表達不滿。',
   question:'又讀錯！呢個垃圾遊戲真係好×煩呀！',
   next:'問問學生在哪裏卡住，先選一個音節慢慢練習。'},
  {days:3, time:'13:07', share:'qr', kind:'欺凌', reason:'學生提到同學嘲笑自己的發音，請私下了解情況。',
   question:'佢哋成日笑我讀得唔準，我想鬧返佢哋係死蠢！',
   reply:'被人取笑一定很難受。你可以說：「請不要笑我，我還在練習。」如果他們繼續，請告訴老師。',
   next:'先聽聽學生的感受，了解是否需要協助，避免在班上點名。'},
  {days:12, time:'17:32', share:'', kind:'罵人粗口',
   next:'私下了解學生的情況，留意是否在引述別人的說話。'}
];

// The main simulated roster has up to six classes per grade. Two more fictional
// classes round out the eight class options in this independent activity sample.
const seats = ['4A07','6B14','3C21','5D09','1A18','2E08','4B12','6F05','3G13','2H15','5A22','1B16','4C11','3A04','6A24','5B06','2C20','1D10',
               '4A17','2B03','3D19','6D12','5C16','1C24','3B10','5E17','1E15','2A09','4D02','6C08'];
const weekCounts = [36,32,29,27,25,23,22,21,20,18,17,16,15,14,11,9,7,5];
const extraNames = {'3G13':'趙樂言','2H15':'方心悠'};
const seat = p => p.grade + p.cls + String(p.classNo).padStart(2,'0');

export function demoActivities({roster, poems}, now = Date.now()) {
  const people = new Map(roster.filter(p=>p.demo===true && p.researchId?.startsWith('r_demo_')).map(p=>[seat(p),p.displayName]));
  const date = days => new Date(now+8*3600000-days*86400000).toISOString().slice(0,10);
  const localTime=new Date(now+8*3600000).toISOString().slice(11,16);
  return seats.map((id,i)=>{
    const grade=Number(id[0]), cls=id[1], classNo=Number(id.slice(2));
    const displayName=people.get(id) || extraNames[id] || '示範學生 '+id;
    const books=poems.filter(p=>p.grade===grade && p.lines?.length);
    const reading=[], chat=[];
    // Each interval contributes its own events. Shorter ranges are true subsets.
    const intervals=[[0,7,weekCounts[i]||0],[7,23,i<24?12+(i*13)%29:0],[30,45,9+(i*5)%21]];
    for (const [start,span,count] of intervals) {
      if (!count) continue;
      const firstDay = start+(i*3)%span;
      for (let j=0; books.length && j<count; j++) {
        const session=Math.floor(j/6);
        const days=start+(firstDay-start+session*2)%span;
        const book=books[(i+session+start)%books.length];
        const line=j%6%book.lines.length;
        reading.push({days,date:date(days),book:book.title,line:line+1,text:book.lines[line].text,
          score:Math.min(100,56+(17*i+j*7+start)%41+session)});
      }
      for (let j=0;j<Math.ceil(count/3);j++) {
        const example=!j && examples[i]?.days>=start && examples[i]?.days<start+span ? examples[i] : null;
        const days=example?.days ?? start+(firstDay-start+j*3)%span;
        const flag=example && {...example,poemTitle:books[i%books.length]?.title,
          time:days===0 && example.time>localTime ? localTime : example.time};
        chat.push({days,date:date(days),topic:flag?topics[3]:topics[(j+i+start)%4],flag});
      }
    }
    return {id,grade,cls,classNo,displayName,reading,chat};
  });
}

function matches(pupil,query='') {
  const {displayName,grade,cls,classNo,id}=pupil;
  const key=[displayName,id,grade+cls+classNo,grades[grade-1]+'年級'+cls+'班'+classNo+'號',grade+'年級'+cls+'班'+classNo+'號',grade+cls+'班'+classNo+'號'].join(' ').toLowerCase();
  return query.trim().normalize('NFKC').toLowerCase().split(/\s+/).every(q=>key.includes(q));
}

export function filterActivities(records, {view,days,grade,cls,query,onlyPending}, decisions=new Map()) {
  const results=[];
  for (const pupil of records) {
    if ((grade && Number(grade)!==pupil.grade) || (cls && cls!==pupil.cls) || !matches(pupil,query)) continue;
    const entries=pupil[view].filter(e=>!days || e.days<days).sort((a,b)=>a.days-b.days);
    if (!entries.length) continue;
    const flagged=entries.find(e=>e.flag);
    const decision=flagged && decisions.get(pupil.id);
    const pending=!!flagged && !decision;
    if (view==='chat' && onlyPending && !pending) continue;
    results.push({pupil,entries,flagged,pending,decision});
  }
  return results.sort((a,b)=>Number(b.pending)-Number(a.pending)||Number(!!b.flagged)-Number(!!a.flagged)||b.entries.length-a.entries.length);
}

function readingGroups(entries) {
  const groups=new Map();
  for (const {book,line,text,score} of entries) {
    if (!groups.has(book)) groups.set(book,{book,total:0,lines:new Map()});
    const group=groups.get(book);
    group.total++;
    if (!group.lines.has(line)) group.lines.set(line,{line,text,scores:[]});
    group.lines.get(line).scores.push(score);
  }
  return [...groups.values()];
}

export function activityCSV(rows, view) {
  const columns=['模擬學生','年級','班別','座號','香港日期',...(view==='reading'?['篇目','句次','句子','分數']:['提問類別','轉告類別','跟進狀態'])];
  const values=rows.flatMap(({pupil,entries,decision})=>entries.map(e=>[
    pupil.displayName,pupil.grade,pupil.cls,pupil.classNo,e.date,
    ...(view==='reading'?[e.book,e.line,e.text,e.score]:[e.topic,e.flag?.kind||'',e.flag?(decision||'待跟進'):''])
  ]));
  // Only the category and review status are exported, never chat content.
  const cell=v=>'"'+String(v).replace(/^(?=\s*[-=+@])/, "'").replaceAll('"','""')+'"';
  return '\uFEFF'+[columns,...values].map(row=>row.map(cell).join(',')).join('\r\n');
}

function save(rows, state) {
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(new Blob([activityCSV(rows,state.view)],{type:'text/csv;charset=utf-8'}));
  anchor.download='模擬數據_'+(state.view==='reading'?'朗讀測評':'聊天統計')+'_'+daysLabel(state.days)+
    (rows.length===1?'_'+rows[0].pupil.displayName:'')+'.csv';
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),10000);
}

function readingBody(row) {
  return '<div class="ea-summary"><strong>共 '+row.entries.length+' 次測評</strong><button type="button" class="button small" data-ea-person-export>'+download+'匯出逐次分數</button></div>'+
    readingGroups(row.entries).map(group=>`<section class="ea-book">
      <h3>《${esc(group.book)}》<span>${group.total} 次</span></h3>
      <table><thead><tr><th>句子</th><th>測評次數</th><th>平均分</th></tr></thead><tbody>
      ${[...group.lines.values()].sort((a,b)=>a.line-b.line).map(({line,text,scores})=>
        `<tr><th scope="row"><small>第 ${line} 句</small> ${esc(text)}</th><td>${scores.length}</td><td>${(scores.reduce((a,b)=>a+b)/scores.length).toFixed(1)}</td></tr>`).join('')}
      </tbody></table></section>`).join('');
}

export function chatBody(row) {
  const {entries,flagged,decision}=row;
  const flag=flagged?.flag;
  const actions=decision?['還原']:['已跟進','無需跟進'];
  return (flag?`<section class="ea-review">
    <header><h3>${shield}需要關注 · ${esc(flag.kind)}</h3><span class="ea-badge">已轉告老師</span></header>
    <div class="ea-meta"><span>${flag.poemTitle?'《'+esc(flag.poemTitle)+'》 · ':''}學生向詩人提問</span>
      <time datetime="${flagged.date}T${flag.time}+08:00">${flagged.date} ${flag.time}</time></div>
    <p class="ea-reason"><strong>轉告內容</strong>${esc(flag.reason||'只轉告類別，未附對話內容。')}</p>
    ${flag.share?`<div class="ea-messages">
      ${flag.share.includes('q')?`<p><b>學生原話</b>${esc(flag.question)}</p>`:''}
      ${flag.share.includes('r')?`<p><b>詩人回覆</b>${esc(flag.reply)}</p>`:''}
    </div>`:''}
    <p class="ea-next"><b>建議跟進</b>${esc(flag.next)}</p>
    <div class="ea-review-actions"><strong role="status">${decision||'待老師跟進'}</strong>
      ${actions.map((label,i)=>`<button type="button" data-ea-decision="${label}" class="button small ${!decision&&!i?'primary':''}">${label}</button>`).join('')}
    </div>
    <p class="ea-note">模擬操作，只在此頁生效，重新載入即會重設。</p>
  </section>`:'')+
  `<section class="ea-topics"><h3>提問類別 · 共 ${entries.length} 次</h3>
    ${topics.map(label=>`<p>${label}<strong>${entries.filter(e=>e.topic===label).length}</strong></p>`).join('')}
  </section>`;
}

function table(rows, state) {
  const reading=state.view==='reading';
  const label=reading?'測評':'提問';
  const max=Math.max(...rows.map(r=>r.entries.length));
  const page=rows.slice(state.page*pageSize,(state.page+1)*pageSize);
  const renderRow=({pupil,entries,pending,decision,flagged})=>{
    const detail=reading?readingGroups(entries).map(g=>esc(g.book)+' '+g.total).join('、'):
      flagged?`<span class="ea-badge${pending?' ea-warning':''}">${pending?'需要關注':decision}</span>${esc(flagged.flag.kind)}
         <span class="ea-forwarded">已轉告</span>
         <small>${flagged.flag.share.includes('q')?'「'+esc(flagged.flag.question)+'」':'只轉告類別'}</small>`:
        topics.filter(t=>entries.some(e=>e.topic===t)).join('、');
    return `<tr class="${pending?'ea-pending':''}">
      <th scope="row">${esc(pupil.displayName)}<small>${classLabel(pupil)}</small></th>
      <td class="ea-count"><strong>${entries.length}</strong><meter min="0" max="${max}" value="${entries.length}" aria-label="${label}次數"></meter></td>
      <td class="ea-details">${detail}</td>
      <td><button type="button" class="button small" ${reading?'data-reading-student':'data-chat-topics'}="${pupil.id}" aria-haspopup="dialog">${reading?'看每句':'看聊天'}</button></td>
    </tr>`;
  };
  return `<table class="ea-table"><caption class="sr-only">模擬學生${label}紀錄</caption>
    <thead><tr><th scope="col">學生及班別座號</th><th scope="col">${label}次數</th><th scope="col">${reading?'各篇測評次數':'需要關注／提問類別'}</th><th scope="col"><span class="sr-only">明細</span></th></tr></thead>
    <tbody>${page.map(renderRow).join('')}</tbody></table>
    ${rows.length>pageSize?`<div class="ea-pages">
       <button class="button small" type="button" data-ea-page="-1" ${!state.page?'disabled':''}>上一頁</button>
       <span>第 ${state.page+1} / ${Math.ceil(rows.length/pageSize)} 頁</span>
       <button class="button small" type="button" data-ea-page="1" ${(state.page+1)*pageSize>=rows.length?'disabled':''}>下一頁</button></div>`:''}`;
}

function layout() {
  const options=(items,suffix)=>'<option value="">全部</option>'+items.map(item=>`<option value="${item}">${item} ${suffix}</option>`).join('');
  return `<div class="ea-toolbar">
    <div class="ea-tabs" role="group" aria-label="活動類別">
      <button type="button" data-reading-view="reading">${mic}朗讀測評次數</button>
      <button type="button" data-reading-view="chat">${chat}AI聊天次數<span class="ea-alert-count" hidden></span></button>
    </div>
    <div class="ea-days" role="group" aria-label="時間範圍">
      ${ranges.map(([n,label])=>`<button type="button" data-reading-days="${n}">${label}</button>`).join('')}
    </div></div>
    <div class="ea-filters">
      <label>年級<select name="grade" data-reading-filter>${options([1,2,3,4,5,6],'年級')}</select></label>
      <label>班別<select name="cls" data-reading-filter>${options([...'ABCDEFGH'],'班')}</select></label>
      <label>搜尋學生<input type="search" id="reading-search" placeholder="姓名、班別或座號" autocomplete="off"></label>
      <button type="button" class="button small quiet" data-ea-reset>重設</button>
      <button type="button" class="button small" data-ea-export>${download}匯出明細</button>
    </div>
    <div id="reading-log-body"></div>`;
}

export function mountEaseActivity(host, data) {
  if (!host) return;
  const records=demoActivities(data);
  const state={view:'reading',days:7,grade:'',cls:'',query:'',onlyPending:false,page:0};
  const decisions=new Map();
  const dialog=document.querySelector('#student-dialog');
  const content=document.querySelector('#student-dialog-content');
  host.innerHTML=layout();
  const body=host.querySelector('#reading-log-body');
  const find=selector=>host.querySelector(selector);
  let selected=[];
  function render() {
    const {view,days,grade,cls,onlyPending}=state;
    const reading=view==='reading';
    const scope=[grade?grade+' 年級':'',cls?cls+' 班':''].filter(Boolean).join(' · ')||'全校';
    const flagged=filterActivities(records,{...state,view:'chat',onlyPending:true},decisions).length;
    selected=filterActivities(records,state,decisions);
    const total=selected.reduce((n,row)=>n+row.entries.length,0);
    state.page=Math.min(state.page,Math.max(0,Math.ceil(selected.length/pageSize)-1));
    host.querySelectorAll('[data-reading-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.readingView===view)));
    host.querySelectorAll('[data-reading-days]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.readingDays===days)));
    const count=find('.ea-alert-count');
    count.hidden=!flagged;
    count.innerHTML=flagged+'<span class="sr-only"> 條需要關注</span>';
    find('[data-ea-export]').disabled=!selected.length;
    body.innerHTML=`<div class="ea-summary">
      <p role="status">${daysLabel(days)} · ${scope}${onlyPending?' · 待跟進':''}：<strong>${selected.length}</strong> 位學生，共 <strong>${fmt(total)}</strong> 次${reading?'測評':'提問'}</p>
      <span class="demo-label">獨立模擬數據</span>
    </div>
    ${reading?'':`<div class="ea-safety">
      ${shield}<div><strong>需要關注 · ${flagged} 條待跟進</strong><span class="ea-watch">24 小時自動監測</span>
        <p>老師可在這裏查看轉告，及時跟進學生情況。</p></div>
      <button type="button" class="button small" aria-pressed="${onlyPending}" data-ea-pending>${onlyPending?'查看全部':'只看待跟進'}</button>
    </div>`}
    ${selected.length?table(selected,state):`<p class="ea-empty">${onlyPending?'目前沒有待跟進的轉告。':'沒有符合條件的模擬紀錄，請調整時間或搜尋條件。'}</p>`}
    <p class="ea-note">${reading?'每句朗讀送交評分一次，計作一次測評。':'每次向詩人提問計一次。一般對話只顯示類別及次數，匯出檔案不含對話內容。'}日期以香港時間計算。</p>`;
  }

  function open(row) {
    const reading=state.view==='reading';
    const {pupil}=row;
    content.innerHTML=`<header class="dialog-header">
      <div><h2 id="student-dialog-title">${esc(pupil.displayName)}</h2>
        <p class="helper">${classLabel(pupil)} · ${daysLabel(state.days)} · 模擬${reading?'朗讀':'聊天'}紀錄</p></div>
      <button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉活動紀錄">×</button></header>
      <div class="dialog-body ea-dialog">${reading?readingBody(row):chatBody(row)}</div>`;
    const detail=content.querySelector('.ea-dialog');
    detail.addEventListener('click',event=>{
      if (event.target.closest('[data-ea-person-export]')) return save([row],state);
      const next=event.target.closest('[data-ea-decision]')?.dataset.eaDecision;
      if (!next) return;
      if (next==='還原') decisions.delete(pupil.id);
      else decisions.set(pupil.id,next);
      detail.innerHTML=chatBody({...row,decision:decisions.get(pupil.id)});
      detail.querySelector('[data-ea-decision]').focus({preventScroll:true});
      render();
    });
    dialog.showModal();
    dialog.scrollTop=0;
  }

  host.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button || button.disabled) return;
    const key=button.dataset;
    const id=key.readingStudent || key.chatTopics;
    if (id) return open(selected.find(r=>r.pupil.id===id));
    if ('eaExport' in key) return save(selected,state);
    if ('eaPage' in key) {
      state.page+=Number(key.eaPage);
      render();
      body.scrollIntoView({block:'start'});
      body.querySelector('tbody button')?.focus({preventScroll:true});
      return;
    }
    if ('readingView' in key) { state.view=key.readingView; state.onlyPending=false; }
    else if ('readingDays' in key) state.days=Number(key.readingDays);
    else if ('eaPending' in key) state.onlyPending=!state.onlyPending;
    else if ('eaReset' in key) {
      state.grade=state.cls=state.query='';
      state.onlyPending=false;
      state.days=7;
      host.querySelectorAll('select,input').forEach(field=>field.value='');
    } else return;
    state.page=0;
    render();
    if ('eaPending' in key) find('[data-ea-pending]').focus({preventScroll:true});
  });
  host.addEventListener('change',event=>{
    if (!event.target.matches('[data-reading-filter]')) return;
    state[event.target.name]=event.target.value;
    state.page=0;
    render();
  });
  function search(event) {
    if (event.isComposing) return;
    state.query=event.target.value;
    state.page=0;
    render();
  }
  find('#reading-search').addEventListener('input',search);
  find('#reading-search').addEventListener('compositionend',search);
  render();
}
