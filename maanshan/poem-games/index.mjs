// This dispatcher is itself loaded only when a game is opened. Each game loads
// its own scene. The mountain photography game alone loads its 3D viewer;
// no game asks for camera or AR permissions.
import {createProcessResearch} from './research.mjs?v=20260920a';
const loaders={
 'yong-e':()=>import('./goose.mjs?v=20261007-school46').then(m=>m.mountGoose),
 'zeng-wang-lun':()=>import('./zeng.mjs?v=20261007-school46').then(m=>m.mountFarewell),
 'ti-xi-lin-bi':()=>import('./views.mjs?v=20261006-school43').then(m=>m.mountMountain),
 'bo-chuan-gua-zhou':()=>import('./river.mjs?v=20261009-school54').then(m=>m.mountRiver),
 'gui-yuan-tian-ju':()=>import('./garden.mjs?v=20261009-school54').then(m=>m.mountGarden),
 'zao-chun':()=>import('./rain.mjs?v=20261007-school46').then(m=>m.mountRain),
 'yong-xue':()=>import('./snow-count.mjs?v=20261009-school54').then(m=>m.mountSnowCount),
 'hua-ji':()=>import('./rooster.mjs?v=20261009-school54').then(m=>m.mountRooster),
 'qi-bu-shi':()=>import('./seven-steps.mjs?v=20261007-school46').then(m=>m.mountSevenSteps),
 'jue-ju':()=>import('./couplet.mjs?v=20261009-school54').then(m=>m.mountCouplet),
 'zheng-ren-mai-lu':()=>import('./shoe-market.mjs?v=20261007-school46').then(m=>m.mountShoeMarket),
 'ke-zhi':()=>import('./guest.mjs?v=20261009-school54').then(m=>m.mountGuest),
 'chun-xiao':()=>import('./spring-birds.mjs?v=20261030-round3').then(m=>m.mountSpringBirds),
 'min-nong':()=>import('./rice-bowls.mjs?v=20261030-round3').then(m=>m.mountRiceBowls),
 'xiao-chi':()=>import('./pond-dragonfly.mjs?v=20261030-round3').then(m=>m.mountPondDragonfly),
 'wang-mei-zhi-ke':()=>import('./plum-march.mjs?v=20261030-round3').then(m=>m.mountPlumMarch),
 'you-zi-yin':()=>import('./stitch-robe.mjs?v=20261030-round3').then(m=>m.mountStitchRobe),
 'zeng-liu-jing-wen':()=>import('./fruit-sort.mjs?v=20261030-round3').then(m=>m.mountFruitSort),
 'feng-qiao-ye-bo':()=>import('./bell-tones.mjs?v=20261030-round3').then(m=>m.mountBellTones),
 'jin-lv-yi':()=>import('./flower-pick.mjs?v=20261030-round3').then(m=>m.mountFlowerPick),
 'shi-hui-yin':()=>import('./limestone.mjs?v=20261030-round3').then(m=>m.mountLimestone),
 'chang-ge-xing':()=>import('./morning-dew.mjs?v=20261030-round3').then(m=>m.mountMorningDew),
 'quan-xue':()=>import('./earth-mountain.mjs?v=20261030-round3').then(m=>m.mountEarthMountain),
 'shu-du-jing-si':()=>import('./three-arrivals.mjs?v=20261030-round3').then(m=>m.mountThreeArrivals)
};
// 小老師找錯 and 讀音小偵探 are the same two games for every poem, with each poem's words.
const practice={
 spot:()=>import('./teacher-spot.mjs?v=20261030-round3').then(m=>m.mountTeacherSpot),
 rule:()=>import('./sound-rule.mjs?v=20261030-round3').then(m=>m.mountSoundRule)
};
export function mountPoemGame(holder,{slug,game:kind,...options}={}){
 const loader=kind?practice[kind]:loaders[slug];
 if(!loader)throw new TypeError('Unknown poem game');
 let dead=false,game=null,generation=0,pendingSolution=false;
 const research=createProcessResearch(options.onResearch,{prefix:kind?`game.${kind}.${slug}`:`game.${slug}`,alive:()=>!dead});
 const events=new AbortController();
 const load=async()=>{
  if(generation)research.retry('module');
  const version=++generation;
  holder.innerHTML='<p class="poem-game-loading" role="status">小畫卷正在展開…</p>';
  try{
   const mount=await loader();if(dead||version!==generation)return;
   holder.replaceChildren();game=mount(holder,{...options,...(kind?{slug}:{}),reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
   if(pendingSolution)game.showSolution?.();
  }catch{
   if(dead||version!==generation)return;
   research.error('module');
   holder.innerHTML='<div class="poem-game-loading" role="status"><p>畫卷剛才未能展開。</p><button type="button" data-game-load-retry>再試一次</button></div>';
  }
 };
 holder.addEventListener('click',event=>{if(event.target.closest('[data-game-load-retry]'))load();},{signal:events.signal});
 load();
 return {destroy(){dead=true;generation++;events.abort();game?.destroy();holder.replaceChildren();},showSolution(){pendingSolution=true;game?.showSolution?.();}};
}
