/* Kat-Attack | Alle Positionen sind Pfotenkontakte im Koordinatensystem des Zimmers.
   Die Kopfprofile stammen aus den vier vorhandenen Flugzeichnungen. */
(function (root) {
  'use strict';
  const coats = {
    rot:   ['#d96319','#a2350c','#572214','#ffefbc','#f89c31'],
    grau:  ['#fff8dd','#e5d6c1','#502815','#fff7e2','#f79819'],
    creme: ['#eac58b','#bb8859','#896040','#fff0c8','#fbe4ab'],
    sw:    ['#fff2d6','#dcbf9f','#422521','#422521','#fffbec']
  };
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(t) { t=clamp(t); return t*t*(3-2*t); }
  const route = (a,b) => (a==='schrank'||b==='schrank') && a!=='bank' && b!=='bank' && a!==b ? [a,'bank',b] : [a,b];
  function plan(A,B,width) {
    const s = Math.min(width/414, A.height/417);
    const dx = (B.x-A.x)/s, dy=(B.y-A.y)/s;
    const sign = dx < 0 ? -1 : 1;
    const reach = Math.min(1,Math.abs(dx)/110);
    const len = Math.hypot(dx,dy);
    const prep = 190+Math.min(104,len*.39);
    const rise = Math.max(0,-dy)+13+reach*16;
    const uphill = Math.sqrt(rise), downhill=Math.sqrt(rise+dy);
    const air = Math.max(215, (uphill+downhill)*18, Math.abs(dx)*1.48);
    return {A,B,width,s,dx,dy,sign,reach,prep,rise,air,peak:uphill/(uphill+downhill),
      contact:prep+air, total:prep+air+275};
  }

  // Bodenkontakt, Abstoß, Scheitel, Auffangen und Nachfedern.
  function pose(p,ms) {
    const {A,B,s,sign,reach,dx,dy,rise,prep,air,contact,peak}=p;
    const u=clamp((ms-prep)/air), after=ms-contact;
    const bend=ease((ms-55)/(prep-130)), push=ease((ms-prep+75)/110);
    const tuck=Math.sin(Math.PI*u), flight=ease(u*5)*ease((1-u)*5);
    const settle=ease(after/102), recover=ease((after-92)/148);
    const lift=push*(1-settle);
    const axis=Math.atan2(2*rise*(u-peak)/(peak*peak),Math.max(92,Math.abs(dx)));
    const pitch=axis*.80*lift;
    const z=rise*((u-peak)/peak)**2-rise;
    // Nahe am Rand rückt der Körper leicht nach innen, damit auch die Ohren im Bild bleiben.
    const margin=48*s;
    const x=Math.max(margin,Math.min(p.width-margin,A.x+dx*s*u)), y=A.y+z*s;
    const weight=bend*(1-push)+settle-recover;
    const spread=(.82+.18*reach);
    // Beim Drehen rücken die Pfoten zusammen, die Brust hebt sich.
    const facing=1-ease((ms-48)/94)+ease((after-131)/88);
    const half=(13+5*lift)*spread*Math.cos(pitch)*(1-.72*facing);
    const offset=Math.sin(pitch)*18;
    const h=-23-Math.abs(offset)*.78+6*weight-1.6*Math.sin(Math.PI*recover);
    const hip=[-half,h-offset], chest=[half,h+offset];
    const leap=ease(u*4.5)*(1-ease((u-.35)/.32));
    const stretch=ease((u-.46)/.35)*(1-ease((u-.84)/.24));
    const aim=Math.atan2(dy,Math.max(65,Math.abs(dx)));
    const spin=aim*ease(ms/120)*(1-push)+pitch*.72 +.13*(settle-recover);
    const back=[-14*spread-21*leap+9*tuck, -10*tuck+Math.min(0,-offset)*1.3];
    const front=[14*spread+18*leap+10*stretch, -13*push*(1-ease((u-.5)/.5))-15*leap+Math.min(0,offset)*.92];
    // Vorderpfoten treffen zuerst auf. Die Hinterpfoten folgen 86 ms später.
    const lag=ease((u-.67)/.33)*(1-ease(after/86));
    back[1]-=lag*13;
    if(after>=0)back[1]*=1-ease(after/86);
    if(after>=0)front[1]=0;
    // Bei tiefen Landungen den Kopf über den Vorderpfoten halten.
    if(offset>0)chest[1]-=offset*.24;
    chest[1]-=facing*12;
    back[0]+=facing*5;
    front[0]-=facing*8;
    const tail=Math.sin((u-.22)*Math.PI*1.35)*lift;
    const swing=9*Math.sin(ms*.009)+17*tail+spin*18;
    return {x,y,s,sign,hip,chest,front,back,spin,swing,flight,tuck,
      shadow:Math.max(0,1-Math.min(Math.abs(z),Math.abs(z-dy))/43)*(1-.9*tuck),
      ground:u<peak?A.y:B.y, alpha:ms<49||after>211?0:1, facing,
      sit:1-.23*ease(ms/49)*(1-ease((after-211)/64))};
  }
  function defs(url) {
    return '<defs><clipPath id="katProfile"><path d="M368 177 H622 V448 H515 L442 406 L385 365Z"/></clipPath>'+
      '<g id="katFace" clip-path="url(#katProfile)"><image xlink:href="'+url+'" width="640" height="640"/></g></defs>';
  }
  function sprite(id,P) {
    const [fur,shade,mark,paw,light]=coats[id];
    const {hip:[x,y],chest:[X,Y],front,back,swing,flight,tuck,spin}=P;
    let out='';
    function line(path,color,size) {
      out+='<path d="'+path+'" stroke="'+color+'" stroke-width="'+size+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    function shape(path,color) {out+='<path d="'+path+'" fill="'+color+'"/>';}
    function oval(cx,cy,rx,ry,col){out+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+col+'"/>';}
    const stripe=id==='rot'||id==='creme';
    const tail='M'+x+' '+y+' C'+[x-20,y-5-swing,x-31,y+23-swing*1.5,x-41,y-3-swing];
    line(tail,mark,8);
    if(id!=='sw')out+='<path d="'+tail+'" fill="none" stroke="'+(id==='grau'?light:fur)+'" stroke-width="8.2" stroke-dasharray="'+(stripe?'8 5':'17 12')+'"/>';
    function leg(hind,far){
      const [a,b]=hind?[x,y]:[X,Y], foot=hind?back:front;
      const fx=foot[0]-(far?4+5*flight:0),fy=foot[1]-(far?1+4*flight:0);
      const bend=(hind?1:-1)*Math.max(2,14-Math.hypot(fx-a,fy-b)*.33);
      const path='M'+[a,b]+' Q'+[(a+fx)/2+1.6*bend,(b+fy)/2,fx-1,fy-4];
      line(path,far?shade:fur,10);
      if(stripe)out+='<path d="'+path+'" stroke="'+mark+'" fill="none" stroke-width="10" stroke-dasharray="3 7"/>';
      line('M'+[fx-2,fy-(id==='sw'?11:6)]+' L'+[fx-1,fy-4]+' '+[fx+2,fy-3.5],far&&id!=='sw'?shade:paw,7);
    }
    leg(true,true);leg(false,true);
    const rot=Math.atan2(Y-y,X-x)*180/Math.PI,L=Math.hypot(X-x,Y-y);
    out+='<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+(L/32)+' 1)">';
    line('M0 0 Q16 -5 32 0',fur,28);
    shape('M-7 9 Q14 6 42 3 L33 13 L3 14Z',id==='sw'?shade:light);
    if(stripe)for(let k=0;k<4;k++)shape('M'+[k*8,-14-(k===0?0:1)]+' l5 -.5 -2 12Z',mark);
    if(id==='grau'){oval(12,-7,14,9,light);oval(22,-11,7,5,mark);}
    out+='</g>';
    leg(true,false);oval(x,y,13,13,fur);
    if(stripe)shape('M'+[x-11,y-6]+' l11 4 -12 1Z M'+[x-12,y+2]+' l12 2 -10 2Z',mark);
    leg(false,false);
    line('M'+[X,Y]+' l5 -10',fur,20);
    const tilt=spin*180/Math.PI;
    out+='<use xlink:href="#katFace" transform="translate('+(X+9-7*P.facing)+' '+(Y-16+spin*9)+') rotate('+tilt+') scale(.205) translate(-470 -337)"/>';
    return '<g transform="translate('+P.x+' '+P.y+') scale('+(P.s*P.sign)+' '+P.s+')">'+out+'</g>';
  }
  // Kurzes gefiltertes Rascheln plus gedämpfter Kontakt. Nur nach Nutzergeste.
  let context;
  function enableSound() {
    if(root.UEBERGANG?.ton===false || api.ton===false) return;
    try {
      const Audio = root.AudioContext || root.webkitAudioContext;
      if(Audio && (!context || context.state==='closed')) context=new Audio();
      if(context?.state==='suspended') context.resume().catch(()=>{});
    } catch { /* Auch ohne Ton spielbar. */ }
  }
  function tap(place) {
    if(!context || context.state!=='running' || api.ton===false || root.UEBERGANG?.ton===false) return;
    try {
      const c=context, rate=c.sampleRate;
      const buffer=c.createBuffer(1,Math.floor(rate*.18),rate);
      const data=buffer.getChannelData(0);
      let noise=0;
      const hard=place==='schrank'||place==='karton';
      for(let i=0;i<data.length;i++){
        noise=.83*noise+.17*(2*Math.random()-1);
        data[i]=sampleTap(i/rate,noise,hard);
      }
      const node=c.createBufferSource();
      node.buffer=buffer; node.connect(c.destination); node.start();
    } catch { /* Gerätewechsel */ }
  }
  function sampleTap(t,noise,hard) {
    let v=0;
    for(const start of [0,.071]) {
      const dt=t-start;
      if(dt<0)continue;
      v+=(start ? .62 : 1)*Math.min(1,dt*320)*Math.exp(-dt*44)*
        (noise*.21+Math.sin(dt*(hard?1300:920)-dt*2200)*.061);
    }
    return v;
  }
  function frame(id,P) {
    const shadow='<ellipse cx="'+P.x+'" cy="'+P.ground+'" rx="'+30*P.s+'" ry="'+3.3*P.s+'" fill="#231124" opacity="'+.38*P.shadow+'"/>';
    return shadow+sprite(id,P);
  }
  function mount(kz,id,lay) {
    const url='bilder/kz-'+id+'-flug.webp?v=2';
    const img=new Image(); img.src=url;
    let active=null;
    function play(goal,done) {
      if(active) return active;
      const start=kz.dataset.platz, path=route(start,goal), box=kz.offsetParent;
      const reduce=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const still=kz.querySelector('.kz-figur');
      const moving=document.createElementNS('http://www.w3.org/2000/svg','svg');
      let raf,seq=0,t0,planNow,waiting=0,landed=false,stopped=false;
      const handle={ab:()=>finish(false)};
      active=handle;
      function finish(notify) {
        if(stopped)return;
        stopped=true; active=null; cancelAnimationFrame(raf); moving.remove();
        kz.style.removeProperty('opacity');
        kz.style.removeProperty('transition');
        still.style.removeProperty('scale');
        still.style.removeProperty('transform-origin');
        kz.dataset.platz=goal;
        kz.classList.remove('springt','links','tatzt','ohren');
        lay(kz,'sitzt');
        if(notify && kz.isConnected)done();
      }
      function run(now) {
        if(stopped)return;
        if(!kz.isConnected){finish(false);return;}
        if(!box || start===goal || reduce() || !img.naturalWidth){
          if(box && !img.complete && waiting++<12 && !reduce())raf=requestAnimationFrame(run);
          else finish(true);
          return;
        }
        const w=box.clientWidth,h=box.clientHeight;
        if(!w||!h){finish(true);return;}
        if(!planNow){
          kz.classList.remove('huepft','ohren','springt','tatzt','links');
          kz.style.transition='none';
          lay(kz,'sitzt');
          const point=name=>{
            kz.dataset.platz=name;
            return {x:kz.offsetLeft,y:kz.offsetTop+kz.offsetHeight,height:h};
          };
          planNow=plan(point(path[seq]),point(path[seq+1]),w);

          kz.dataset.platz=path[seq];
          t0=now;landed=false;
          moving.setAttribute('viewBox','0 0 '+w+' '+h);
          moving.setAttribute('aria-hidden','true');
          moving.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden';
          moving.innerHTML=defs(url)+'<g></g>';
          box.appendChild(moving);
        }
        if(planNow.width!==w||planNow.A.height!==h){finish(true);return;}
        const ms=now-t0,p=planNow,P=pose(p,ms);
        const dst=path[seq+1],src=path[seq];
        const level=ms<p.prep+Math.min(96,p.air*.24)?src:ms>p.contact-Math.min(95,p.air*.23)?dst:'air';
        moving.style.zIndex=level==='karton'||level==='sessel'?'3':'6';
        still.style.transformOrigin='50% 100%';
        still.style.scale='1 '+P.sit;
        kz.style.opacity=String(1-P.alpha);
        moving.style.opacity=String(P.alpha);
        moving.lastElementChild.innerHTML=frame(id,P);
        if(ms>=p.contact && !landed){
          landed=true;kz.dataset.platz=dst;
          if(ms<p.contact+140)tap(dst);
        }
        if(ms>=p.total){
          if(++seq===path.length-1){finish(true);return;}
          planNow=null;moving.remove();kz.style.removeProperty('opacity');
        }
        raf=requestAnimationFrame(run);
      }
      if(!reduce()&&start!==goal)enableSound();
      raf=requestAnimationFrame(run);
      return handle;
    }
    return play;
  }
  const api={mount,plan,pose,defs,frame,route,sampleTap,ton:true};
  root.ZimmerSprung=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
