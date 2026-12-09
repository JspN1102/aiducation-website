// 內測預告 (beta previews): what two upcoming features will do, for teachers and
// 試用帳號 only. Nothing here records, uploads or calls a paid service; both the
// teacher dashboard and the pupil page render this copy inside their own dialogs.
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Page fonts only: system Kai fonts on Windows lack many traditional glyphs.
const HAND='font-family="inherit"';

// A dictation sheet in the camera frame: one wrong character circled, one gap marked.
function sheetFigure(){
 const cells=(text,y)=>[...text].map((ch,i)=>{const x=50+i*38;return `<rect x="${x}" y="${y}" width="34" height="34" rx="2" fill="#fff" stroke="#cfdccf"/><path d="M${x+17} ${y+2}v30M${x+2} ${y+17}h30" stroke="#e5ece4" stroke-dasharray="3 3"/>${ch===' '?'':`<text x="${x+17}" y="${y+26}" text-anchor="middle" font-size="22" fill="#34433b" transform="rotate(${[-4,3,-2,5,-3,2,-5][i]} ${x+17} ${y+18})" ${HAND}>${ch}</text>`}`;}).join('');
 return `<svg class="beta-art" viewBox="0 0 520 214" role="img" aria-label="示意：拍下默寫紙後，系統圈出寫錯和漏寫的字">
<rect x="0" y="0" width="520" height="214" rx="16" fill="#f4f7f1"/>
<g transform="rotate(-2.2 190 108)"><rect x="34" y="30" width="310" height="160" rx="6" fill="#fffef9" stroke="#dbe2d6"/>
<text x="50" y="58" font-size="14" fill="#7a877f" ${HAND}>題西林壁　默寫</text>
${cells('橫看成領側成峰',70)}${cells('遠近高低 不同',122)}
<ellipse cx="181" cy="87" rx="22" ry="21" fill="none" stroke="#c4473a" stroke-width="2.4"/>
<text x="214" y="64" font-size="19" font-weight="700" fill="#c4473a" ${HAND}>嶺</text><path d="M199 70l10-6" stroke="#c4473a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M207 158l12 10 12-10" fill="none" stroke="#c4473a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
<text x="219" y="186" text-anchor="middle" font-size="14" font-weight="700" fill="#c4473a" ${HAND}>漏「各」</text></g>
<g fill="none" stroke="#2f7356" stroke-width="3.2" stroke-linecap="round"><path d="M20 42V18h26M358 42V18h-26M20 172v24h26M358 172v24h-26"/></g>
<g class="beta-scan"><rect x="22" y="104" width="334" height="2" fill="#2f7356" opacity=".35"/></g>
<path d="M368 108h22" stroke="#9fbfab" stroke-width="2" stroke-dasharray="4 4"/><path d="M386 102l6 6-6 6" fill="none" stroke="#9fbfab" stroke-width="2" stroke-linecap="round"/>
<rect x="398" y="38" width="108" height="140" rx="12" fill="#fff" stroke="#dce5dc"/>
<text x="452" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#2f7356">批改結果</text>
<text x="412" y="94" font-size="13" fill="#627268">錯字</text><text x="492" y="94" text-anchor="end" font-size="15" font-weight="700" fill="#c4473a">1</text>
<text x="412" y="120" font-size="13" fill="#627268">漏字</text><text x="492" y="120" text-anchor="end" font-size="15" font-weight="700" fill="#c4473a">1</text>
<path d="M412 134h80" stroke="#eef2ec"/>
<text x="412" y="161" font-size="15" fill="#c4473a" text-decoration="line-through">領</text><text x="432" y="161" font-size="13" fill="#9aa69f">→</text><text x="450" y="162" font-size="17" font-weight="700" fill="#2f7356">嶺</text>
</svg>`;
}

// The poet "on the line": a portrait (or brush mark) with sound rings and live bars.
function callFigure(avatar,name){
 const bars=[10,22,34,18,28,14,24].map((h,i)=>`<rect class="beta-bar" style="--i:${i}" x="${i*9}" y="${-h/2}" width="5" height="${h}" rx="2.5"/>`).join('');
 const face=avatar?`<clipPath id="beta-face"><circle cx="260" cy="104" r="50"/></clipPath><image href="${esc(avatar)}" x="210" y="44" width="100" height="125" preserveAspectRatio="xMidYMin slice" clip-path="url(#beta-face)"/>`:`<text x="260" y="122" text-anchor="middle" font-size="48" fill="#2f7356" ${HAND}>${esc((name||'詩').slice(0,1))}</text>`;
 return `<svg class="beta-art" viewBox="0 0 520 214" role="img" aria-label="示意：和${esc(name||'詩人')}像打電話一樣用普通話對談">
<rect x="0" y="0" width="520" height="214" rx="16" fill="#f4f7f1"/>
<circle class="beta-ring" cx="260" cy="104" r="62" fill="none" stroke="#9fc8ad" stroke-width="2"/>
<circle class="beta-ring beta-ring2" cx="260" cy="104" r="62" fill="none" stroke="#9fc8ad" stroke-width="2"/>
<circle cx="260" cy="104" r="54" fill="#fffef9" stroke="#2f7356" stroke-width="3"/>${face}
<g fill="#57936b" transform="translate(112 104)">${bars}</g>
<g fill="#c99a3b" transform="translate(348 104)">${bars}</g>
<rect x="196" y="170" width="128" height="30" rx="15" fill="#2f7356"/>
<text x="260" y="190" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">通話中 · 普通話</text>
<g transform="translate(34 34)"><rect width="136" height="34" rx="12" fill="#fff" stroke="#dce5dc"/><text x="68" y="22" text-anchor="middle" font-size="13" fill="#4d5d54">「這首詩在說什麼？」</text></g>
<g transform="translate(360 30)"><rect width="112" height="34" rx="12" fill="#eaf3ec" stroke="#cfe2d4"/><text x="56" y="22" text-anchor="middle" font-size="13" fill="#2f7356">「你聽我說……」</text></g>
</svg>`;
}

function steps(items){return `<ol class="beta-steps">${items.map(([title,text])=>`<li><strong>${title}</strong><span>${text}</span></li>`).join('')}</ol>`;}

export const BETA_FEATURES={
 dictation:{title:'紙本默寫拍照批改',short:'學生照常在紙上默寫，老師用 iPad 拍下全班默寫紙，系統自動圈出錯字和漏字。'},
 poetCall:{title:'和詩人實時語音對談',short:'像打電話一樣，學生直接開口和詩人說普通話，詩人即時用聲音回答。'}
};

export function betaBody(kind,{audience='teacher',poet='',avatar=''}={}){
 if(kind==='dictation')return `<figure class="beta-figure">${sheetFigure()}</figure>
<p class="beta-lead">學生照常在紙上默寫，老師用 iPad 把全班的默寫紙拍下來。系統逐個字辨認學生寫的繁體字，和原詩對照，幾分鐘就批改完一個班。</p>
${steps([['照常默寫','學生用平時的默寫紙或練習本，不用平板，也不改變課堂習慣。'],['拍照上傳','老師在後台選好年級和古詩，按學生名單用 iPad 逐張拍下默寫紙。'],['自動批改','和原詩逐字對照，圈出錯字、漏字和多寫的字；看不清楚的字標「待老師確認」，不會亂判。'],['結果回到後台','每位學生錯了哪幾個字、全班最常寫錯的字，可下載 Excel，也能和平板上的默寫練習紀錄一起看。']])}
<div class="beta-note"><strong>現在進度</strong><p>我們正在用真實的默寫紙測試繁體手寫辨認的準確度。正式開放後，會在這個後台通知各位老師。</p></div>`;
 const who=esc(poet||'詩人');
 const lead=audience==='teacher'
  ?`學生在「和詩人聊天」按一下通話，就能直接開口用普通話和詩人對談，詩人即時用聲音回答，像打電話一樣自然。`
  :`按一下通話，就能直接開口和${who}說普通話。${who}會即時用聲音回答你，像打電話一樣。`;
 const items=audience==='teacher'
  ?[['開口就能聊','不用打字，也不用按住錄音鍵；學生說完，詩人就接著回應，中途可以插話、追問。'],['多聽多說普通話','詩人用標準普通話回答，學生在對話裏自然地聽和說。'],['聊完練字音','通話結束後，列出學生說得不夠準的字音，可以馬上跟讀。'],['安全有範圍','話題圍繞這首詩和詩人的生平，沿用現在文字聊天的安全檢查。']]
  :[['開口就能聊','不用打字，也不用一直按著麥克風；你說完，詩人就回答，中途還可以插話、追問。'],['聽標準普通話','詩人用標準普通話和你說話，你可以學他怎麼讀。'],['聊完練一練','通話結束後，會告訴你哪幾個字說得還不夠準，馬上跟讀。'],['只聊詩和詩人','可以問這首詩寫了什麼、詩人過著怎樣的生活。']];
 const note=audience==='teacher'
  ?'我們正在測試通話的延遲和普通話評分。學生頁面「和詩人聊天」已放了入口，目前只有老師帳號和試用帳號看得到；正式開放後會通知各位老師。'
  :'這個功能正在內測中，暫時還不能通話。正式開放後，老師會告訴大家。';
 return `<figure class="beta-figure">${callFigure(avatar,poet)}</figure>
<p class="beta-lead">${lead}</p>
${steps(items)}
<div class="beta-note"><strong>${audience==='teacher'?'現在進度':'什麼時候可以用？'}</strong><p>${note}</p></div>`;
}
