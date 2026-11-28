import { _decorator, Component, Node, Sprite, SpriteFrame, Texture2D, UITransform,  view, ResolutionPolicy, resources, ImageAsset } from 'cc';
import {Round,Item,Move} from './Level';
import {albumHeader,orderSlip,albumTray} from './CatFrame';
import {RoomCamera,bindRoomInput} from './RoomCamera';
import {campaign,RoomDefinition} from './Campaign';
import {routeAt,routeBook} from './RouteBook';
import {guideHand,confetti,homeDesk,awardCard,roomTip,paperIcon} from './HarborPresentation';
import {box,text,fittedText,uiFont} from './Illustration';
import {PickHalo,HaloState} from './PickHalo';
import {HarborMusic} from './HarborMusic';
import {basketGlints,clamp01,deliveryPoint,impact,liftTime,pickupCheck,smooth,trail} from './PickMotion';

const W=420,H=840, navy='#253f42', paper='#fff4db', terra='#bc684e', mint='#638c77';
const trayY=784,slotSpacing=78,roomOffset=0;
type Flight={fromRoom:boolean;pullX:number;pullY:number;piece:number,x:number,y:number,tx:number,ty:number,start:number,end:number,move:Move};
type Mode='play'|'pause'|'won'|'lost'|'home'|'celebrate'|'loading'|'map';
type Art={room:HTMLCanvasElement;props:HTMLCanvasElement[];resting:HTMLCanvasElement[];masks:Uint8ClampedArray[]};
@_decorator.ccclass('HarborGame')
export class HarborGame extends Component {
 private round!:Round; private mode:Mode='play'; private assets:HTMLCanvasElement[]=[];private masks:Uint8ClampedArray[]=[];
 private inRoom:HTMLCanvasElement[]=[];
 private board!:Node;private tex!:Texture2D;private frame!:SpriteFrame;private screen!:HTMLCanvasElement;private room!:HTMLCanvasElement;private c!:CanvasRenderingContext2D;
 private flights:Flight[]=[];private time=0;private idle=0;private dirty=true;private lastDraw=-1;private scale=1;
 private note=''; private noteEnd=5;private sound=true;private audio:AudioContext|null=null;
 private shown=[0,1]; private numbers=[0,0,0,0,0];private trayView:number[]=[];private landed=0;private postage=0;
 private artReady=false;private postcards?:CanvasImageSource;
 private traySlides=new Map<number,{x:number;start:number}>();
 private level=1;private recommended=1;private done=new Set<number>();
 private definition:RoomDefinition=campaign[0];private mapReturn:Mode='home';private busyUntil=0;
 private flashIds:number[]=[];private flashUntil=0;
 private ribbon:{a:number;b:number;until:number}|null=null;
 private pieces:Item[]=[];private order:Item[]=[];private labels:string[]=[];private targets:number[]=[];
 private first!:Art;private sceneColor='#fbeab9';private camera=new RoomCamera(roomOffset);private unbindInput?:()=>void;
 private stickers=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>();
 private seals:{lane:number;next:number;until:number}[]=[];private phaseAt=0;private gestureHint=true;
 private halos=new PickHalo();private music=new HarborMusic();
 private pressed:{id:number;since:number}|null=null;
 private laneImpact=[-10,-10];private slotImpact:number[]=[];
 private rejected:{id:number;at:number}|null=null;

 async start(){
  document.documentElement.lang='en';document.title='Cat Room Album';
  view.setDesignResolutionSize(W,H,ResolutionPolicy.SHOW_ALL);
  this.board=new Node('Illustrated playfield');this.board.layer=this.node.layer;this.node.addChild(this.board);
  const ui=this.board.addComponent(UITransform);ui.setContentSize(W,H);
  this.scale=2;
  this.screen=document.createElement('canvas');this.screen.width=Math.round(W*this.scale);this.screen.height=Math.round(H*this.scale);
  this.c=this.screen.getContext('2d')!;this.c.setTransform(this.screen.width/W,0,0,this.screen.height/H,0,0);
  this.tex=new Texture2D();this.tex.reset({width:this.screen.width,height:this.screen.height});
  this.frame=new SpriteFrame();this.frame.texture=this.tex;
  const sp=this.board.addComponent(Sprite);sp.sizeMode=Sprite.SizeMode.CUSTOM;sp.spriteFrame=this.frame;ui.setContentSize(W,H);

  this.unbindInput=bindRoomInput(this.board,this.camera,()=>this.level>1&&this.mode==='play',
   (x,y)=>this.tapAt(x,y),()=>{this.gestureHint=false;this.dirty=true},
   (x,y)=>this.pressAt(x,y),()=>this.clearPress());
  try{
   this.sound=localStorage.getItem('cat-album-muted')!=='1';
   const saved=JSON.parse(localStorage.getItem('cat-album-route-v1')||'null');
   this.postage=Math.max(0,Number(saved?.postage)||0);
   const done=saved?.done??[];
   this.done=new Set(done.filter((id:number)=>campaign.some(r=>r.id===id)));
   this.recommended=campaign.find(r=>r.id===saved?.next)?.id??campaign.find(r=>!this.done.has(r.id))?.id??1;
  }catch{}
  this.music.setEnabled(this.sound);await this.enterLevel(1);
  if(!this.isValid||!this.room)return;this.artReady=true;
  if(this.done.size){this.mode='home';this.noteEnd=0}
  const query=new URLSearchParams(location.search);
  if(query.get('open')==='route'){this.mode='map';this.mapReturn=this.done.size?'home':'play';this.noteEnd=0}
  else {
   const target=Number(query.get('room'));
   if(target===1){this.mode='play';this.noteEnd=0}
   else if(campaign.some(r=>r.id===target))await this.enterLevel(target);
  }
  this.draw();
  resources.load('album/postcards',ImageAsset,(err,img)=>{
   if(!err&&this.isValid){this.postcards=img.data as CanvasImageSource;this.dirty=true}
  });
 }
 private async enterLevel(n:number){
  const def=campaign.find(r=>r.id===n);
  if(!def)return;
  this.mode='loading';this.noteEnd=0;this.dirty=true;
  let art:Art;
  try{
   if(n!==1||!this.first){
    const loaded=await def.art(this.scale);
    if(!this.isValid)return;
    art={...loaded,masks:loaded.resting.map(p=>p.getContext('2d')!.getImageData(0,0,192,160).data)};
    if(n===1)this.first=art;
   }else art=this.first;
  }catch{
   if(!this.first){
    const retry=document.createElement('button');retry.textContent='Retry opening the album';
    retry.className='album-retry';retry.onclick=()=>location.reload();document.body.appendChild(retry);
   }else{this.mode='map';this.mapReturn='home';this.message('Room failed to load. Tap it to retry.',5)}
   return;
  }
  this.halos.clear();this.level=n;this.definition=def;
  this.assets=art.props;this.masks=art.masks;this.inRoom=art.resting;this.room=art.room;
  const rgb=art.room.getContext('2d')!.getImageData(4,Math.ceil(106*this.scale),1,1).data;
  this.sceneColor='rgb('+rgb[0]+','+rgb[1]+','+rgb[2]+')';
  this.pieces=def.items;this.order=def.paintOrder;this.labels=def.categories;this.targets=def.quotas;
  this.restart();
 }
 private restart(){
  this.camera.reset();this.gestureHint=true;
  this.round=new Round(this.pieces,this.targets,this.definition.queues,this.definition.gates,this.definition.pairs,this.definition.leads);
  this.busyUntil=0;this.flashIds=[];this.flashUntil=0;this.ribbon=null;
  this.pressed=null;this.rejected=null;this.laneImpact=[-10,-10];this.slotImpact=Array(5).fill(-10);
  this.mode='play';this.flights=[];this.trayView=[];this.seals=[];this.traySlides.clear();
  this.numbers=this.targets.map(()=>0);this.shown=[0,1];this.landed=0;this.idle=0;
  this.noteEnd=0;this.dirty=true;
 }
 private claim(){
  this.postage+=20;this.done.add(this.level);
  this.recommended=campaign.find(r=>r.id>this.level&&!this.done.has(r.id))?.id??campaign.find(r=>!this.done.has(r.id))?.id??10;
  try{
   localStorage.setItem('cat-album-route-v1',JSON.stringify({done:Array.from(this.done),postage:this.postage,next:this.recommended}));
   
  }catch{}
  this.mode='home';this.noteEnd=0;this.tone(788,.13);this.dirty=true;
 }
 private message(s:string,n=1.5){this.note=s;this.noteEnd=this.time+n;this.dirty=true}
 private tone(f:number,len=.12,delay=0){
  if(!this.sound||!this.audio)return;
  this.music.duck();
  const a=this.audio,t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
  o.type=f<310?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.91,t+len);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.105,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+len);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+len+.01);o.onended=()=>{o.disconnect();g.disconnect()};
  if(f>=400){const overtone=a.createOscillator(),env=a.createGain();overtone.type='sine';
   overtone.frequency.setValueAtTime(f*2.63,t);env.gain.setValueAtTime(.022,t);
   env.gain.exponentialRampToValueAtTime(.0001,t+len*.55);overtone.connect(env);env.connect(a.destination);
   overtone.start(t);overtone.stop(t+len*.56);overtone.onended=()=>{overtone.disconnect();env.disconnect()};
  }
 }
 private canPick(){
  const changing=this.seals.length>0||this.flights.some(f=>f.move.next!==undefined||f.move.lane<0||f.move.from>=0);
  return this.mode==='play'&&this.round.status==='play'&&this.time>=this.busyUntil&&!changing;
 }
 private pieceAt(x:number,y:number){
  if(!this.camera.contains(x,y))return null;
  const p=this.camera.toWorld(x,y);
  for(let k=this.order.length-1;k>=0;k--){
   const it=this.order[k];
   if(this.round.remaining.has(it.id)&&this.hit(it,p.x,p.y))return it;
  }
  return null;
 }
 private pressAt(x:number,y:number){
  const piece=this.canPick()?this.pieceAt(x,y):null;
  this.pressed=piece?{id:piece.id,since:this.time}:null;
  this.dirty=true;
 }
 private clearPress(){if(this.pressed){this.pressed=null;this.dirty=true}}
 private toggleSound(){
  this.sound=!this.sound;this.music.setEnabled(this.sound);
  try{localStorage.setItem('cat-album-muted',this.sound?'0':'1')}catch{}
  this.tone(500);
 }
 private soundButton(x:number,y:number,w:number){
  const c=this.c;c.save();c.globalAlpha=this.sound?1:.62;this.uiIcon(26,x,y,w);
  if(!this.sound){c.beginPath();c.moveTo(x-8,y+8);c.lineTo(x+8,y-8);c.lineWidth=2.2;c.strokeStyle='#785039';c.stroke()}
  c.restore();
 }
 private tapAt(x:number,y:number){
  if(!this.audio){try{const Context=window.AudioContext||(window as any).webkitAudioContext;this.audio=new Context()}catch{}}
  if(this.audio?.state==='suspended')void this.audio.resume().catch(()=>{});
  this.music.activate(this.audio);
  this.dirty=true;
  if(this.mode==='loading'||this.mode==='celebrate')return;
  if(this.mode==='map'){
   if(x>335&&y>18&&y<68){this.toggleSound();return}
   if(y>=20&&y<=68&&x<=104){this.mode=this.mapReturn;this.noteEnd=0;return}
   const id=routeAt(x,y);if(id)void this.enterLevel(id);
   return;
  }
  if(this.mode==='home'){
   if(x>228&&x<282&&y<=66){this.toggleSound();return}
   if(y<=66&&x>=279){this.mode='map';this.mapReturn='home';this.noteEnd=0}
   else if(x>=63&&x<=357&&y>=651&&y<=707)void this.enterLevel(this.recommended);
   else if(this.done.size&&x>=123&&x<=297&&y>=721&&y<=755)void this.enterLevel(1);
   return;
  }
  if(this.mode!=='play'){
   if(x<80||x>340)return;
   if(y>=461&&y<=511){if(this.mode==='pause')this.mode='play';else if(this.mode==='won')this.claim();else this.restart();this.idle=0}
   else if(this.mode==='pause'&&y>513&&y<545)this.restart();
   else if(this.mode==='pause'&&y>=547&&y<572){this.mode='home';this.noteEnd=0}
   return;
  }
  if(y<56&&x<=58){this.mode='map';this.mapReturn='play';this.noteEnd=0;return}
  if(y<56&&x>=99&&x<=316){this.message(this.definition.brief,5);return}
  if(y<56&&x>322){if(x>369)this.mode='pause';else this.toggleSound();return}
  if(y>=62&&y<101){
   const lane=x<210?0:1,cat=this.shown[lane];
   if(cat>=0){const lead=this.round.leads[cat];
    if(this.round.leadPending(cat)){this.flashIds=[lead];this.flashUntil=this.time+3;this.message('Pack the '+this.pieces[lead].name.toLowerCase()+' first to start this order.',3)}
    else this.message(this.labels[cat]+' · '+this.numbers[cat]+' of '+this.targets[cat]+' packed');}
   return;
  }
  if(y>=714){
   const slot=Math.round((x-this.slotX(0))/slotSpacing);
   if(y>=753){
    if(slot>=0&&slot<this.trayView.length){const piece=this.pieces[this.trayView[slot]];this.message(piece.name+' is waiting for the '+this.labels[piece.cat]+' bag.')}
    else {
     const sample=this.orderSamples()[Math.min(3,Math.floor(x/105))];
     if(sample!==undefined){const piece=this.pieces[sample];this.message(piece.name+' · '+this.labels[piece.cat]);}
     else this.message('The tray has five open slots.');
    }
   }
   return;
  }
  if(!this.canPick()||!this.camera.contains(x,y))return;
  const it=this.pressed?this.pieces[this.pressed.id]:this.pieceAt(x,y);
  if(!it||!this.round.remaining.has(it.id))return;
  this.collect(it);
 }
 private collect(it:Item){
   const i=it.id;
   this.idle=0;
   if(this.round.blocked(i)){
    this.rejected={id:i,at:this.time};
    const gate=this.round.seal(i),cover=this.round.covering(i),mate=this.round.mate(i);
    if(gate){this.flashIds=[gate.key];this.message('Pick up the '+this.pieces[gate.key].name.toLowerCase()+' to open this seal.',2.6)}
    else if(cover){this.flashIds=[cover.id];this.message('Move the '+cover.name.toLowerCase()+' on top first.',2.3)}
    else if(mate!==undefined){this.flashIds=[mate];this.ribbon={a:i,b:mate,until:this.time+1.4};this.message('Free the '+this.pieces[mate].name.toLowerCase()+' to collect this pair.',2.5)}
    this.flashUntil=this.time+2.1;this.tone(174,.09);return;
   }
   const before=this.round.tray.slice();const moves=this.round.pick(i);if(!moves.length)return;
   this.noteEnd=0;this.tone(415,.08);
   const taken=moves.filter(m=>m.from<0).map(m=>m.piece);
   if(taken.length===2){this.ribbon={a:taken[0],b:taken[1],until:this.time+.48};this.tone(622,.13,.1)}
   const opened=(this.definition.gates??[]).filter(g=>taken.includes(g.key)&&this.round.remaining.has(g.item));
   if(opened.length){this.flashIds=opened.map(g=>g.item);this.flashUntil=this.time+1.35;this.tone(832,.13,.16)}
   let start=this.time,lastEnd=this.time;
   const trayOrigins=new Map(before.map((id,slot)=>[id,slot]));
   for(const [index,m] of moves.entries()){
    const fromRoom=m.from<0,piece=this.pieces[m.piece];
    if(!fromRoom&&trayOrigins.get(m.piece)===undefined)trayOrigins.set(m.piece,m.from);
    const end=start+(fromRoom?(m.lane<0?.39:.52):.32);
    this.flights.push({piece:m.piece,x:fromRoom?piece.x:this.slotX(Math.min(4,trayOrigins.get(m.piece)??0)),y:fromRoom?piece.y:trayY,
     tx:m.lane<0?this.slotX(Math.min(4,m.slot)):this.laneX(m.lane),ty:m.lane<0?trayY:82,start,end,move:m,fromRoom,
     pullX:0,pullY:-9});
    if(m.lane<0)trayOrigins.set(m.piece,m.slot);
    lastEnd=Math.max(lastEnd,end);
    const feedingFromTray=fromRoom&&moves[index+1]?.from>=0;
    start=m.next!==undefined?end+.63:m.lane<0||feedingFromTray?end+.05:start+.16;
   }
   this.flights.sort((a,b)=>a.end-b.end);
   if(moves.length>1)this.busyUntil=lastEnd;
 }
 private slotX(i:number){return 54+i*slotSpacing}
 private orderPieces(cat:number):Item[]{
  if(cat<0||this.round.counts[cat]===this.targets[cat])return [];
  const pieces=this.pieces.filter(piece=>piece.cat===cat&&this.round.remaining.has(piece.id));
  const lead=this.round.leads[cat];
  if(this.round.leadPending(cat)){
   return pieces.filter(piece=>piece.id===lead);
  }
  return pieces;
 }
 private orderSamples(){
  if(this.trayView.length||this.flights.some(f=>f.move.lane<0))return [];
  const groups=this.shown.map(cat=>this.orderPieces(cat));
  const names=new Set<string>(),ids:number[]=[];
  for(let i=0;i<Math.max(groups[0].length,groups[1].length);i++){
   for(const group of groups){
    const piece=group[i];
    if(piece&&!names.has(piece.name)){ids.push(piece.id);names.add(piece.name);if(ids.length===4)return ids;}
   }
  }
  return ids;
 }
 private laneX(i:number){return 108+204*i}
 private hit(it:Item,x:number,y:number){
  const dx=x-it.x,dy=y-it.y,co=Math.cos(it.angle),si=Math.sin(it.angle);
  const py=-dx*si+dy*co,px=dx*co+dy*si;
  const u=Math.floor((px/it.width+.5)*192),v=Math.floor((py/it.width*96+40)*2);
  return u>=0&&u<192&&v>=0&&v<160&&this.masks[it.id][(v*192+u)*4+3]>55
 }
 update(dt:number){
  if(!this.artReady||this.mode==='pause'&&!this.dirty)return;
  if(this.mode==='play'||this.mode==='celebrate'||this.mode==='home'||this.mode==='map'&&this.noteEnd>this.time){this.time+=Math.min(dt,.1);this.idle+=dt}
  if(this.mode==='celebrate'&&this.time-this.phaseAt>=1.35){this.mode='won';this.dirty=true}
  this.seals=this.seals.filter(s=>{
   if(this.time<s.until)return true;
   this.shown[s.lane]=s.next;this.dirty=true;return false;
  });
  while(this.flights.length&&this.flights[0].end<=this.time){
   const m=this.flights.shift()!.move;
   if(m.lane<0){
    this.trayView[m.slot]=m.piece;
    this.slotImpact[m.slot]=this.time;
    const needsLead=this.round.active.includes(m.cat)&&this.round.leadPending(m.cat);
    if(this.trayView.length===4)this.message('One tray slot left!');
    else if(needsLead)this.message('Held in the tray. Pack the '+this.pieces[this.round.leads[m.cat]].name.toLowerCase()+' first.');
    this.tone(270,.1);
   }
   else{this.laneImpact[m.lane]=this.time;this.numbers[m.cat]=m.count;this.landed++;this.tone(540+m.count*32);
    if(m.next!==undefined){this.seals.push({lane:m.lane,next:m.next,until:this.time+.53});this.message(this.labels[m.cat]+' bag complete!',.65);this.tone(810,.17,.09)}
   }
   if(!this.flights.length){
    const old=this.trayView;
    this.trayView=this.round.tray.slice();
    this.trayView.forEach((id,i)=>{
     const before=old.indexOf(id);
     if(before>=0&&before!==i)this.traySlides.set(id,{x:this.slotX(before),start:this.time});
    });
   }
   if(!this.flights.length&&this.round.status!=='play'){
    this.mode=this.round.status==='won'?'celebrate':'lost';this.phaseAt=this.time;
    if(this.mode==='celebrate'){this.tone(785,.17,.13);this.tone(988,.26,.27)}
   }
   this.dirty=true;
  }
  const feedback=this.pressed||this.laneImpact.some(t=>this.time-t<.32)||this.slotImpact.some(t=>this.time-t<.32);
  if(this.dirty||this.flights.length||this.mode==='play'&&feedback||(this.mode==='play'||this.mode==='celebrate'||this.mode==='home'&&this.time<this.noteEnd+.2)&&this.time-this.lastDraw>.045){this.draw();this.lastDraw=this.time;this.dirty=false}
 }
 private icon(id:number,x:number,y:number,w:number,angle=0,shadow=false,source=this.assets,glow=0){
  const c=this.c;c.save();c.translate(x,y);c.rotate(angle);
  if(glow>0)this.halos.draw(c,source[id],w,'lift',glow);
  if(shadow){c.shadowColor='#43372155';c.shadowBlur=3*this.scale;c.shadowOffsetY=3*this.scale}
  c.drawImage(source[id],-w/2,-w*5/12,w,w*5/6);c.restore();
 }
 private uiIcon(id:number,x:number,y:number,w:number){paperIcon(this.c,id,x,y,w)}
 private sticker(id:number,x:number,y:number,width:number){
  const source=this.assets[id];
  let sticker=this.stickers.get(source);
  if(!sticker){
   sticker=document.createElement('canvas');sticker.width=source.width+16;sticker.height=source.height+16;
   const art=sticker.getContext('2d')!;
   for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    art.drawImage(source,8+Math.cos(angle)*5,8+Math.sin(angle)*5);
   }
   art.globalCompositeOperation='source-in';art.fillStyle='#fffaf0';art.fillRect(0,0,sticker.width,sticker.height);
   art.globalCompositeOperation='source-over';art.drawImage(source,8,8);
   this.stickers.set(source,sticker);
  }
  const scale=width/source.width;
  this.c.drawImage(sticker,x-sticker.width*scale/2,y-sticker.height*scale/2,sticker.width*scale,sticker.height*scale);
 }
 private resting(it:Item,x=it.x,y=it.y,stretchX=1,stretchY=1,halo?:HaloState,strength=1){
  const c=this.c;
  c.save();c.translate(x,y);c.rotate(it.angle);
  const foot=it.width*.22;c.translate(0,foot);c.scale(stretchX,stretchY);c.translate(0,-foot);
  if(halo)this.halos.draw(c,this.inRoom[it.id],it.width,halo,strength);
  c.shadowColor='#624e382e';c.shadowBlur=.8*this.scale;
  c.shadowOffsetX=this.scale*.4;c.shadowOffsetY=this.scale*.8;
  const sprite=this.inRoom[it.id],left=-it.width/2,top=-it.width*5/12;
  c.drawImage(sprite,left,top,it.width,it.width*5/6);
  if(halo){
   c.shadowColor='transparent';c.globalCompositeOperation='screen';c.globalAlpha*=strength*(halo==='hint'?.14:.24);
   c.drawImage(sprite,left,top,it.width,it.width*5/6);
  }
  c.restore();
 }
 private drawRoomPiece(it:Item,hintId:number|undefined){
  const present=this.round.remaining.has(it.id);
  const departing=present?undefined:this.flights.find(f=>f.fromRoom&&f.piece===it.id&&this.time<f.start+liftTime);
  if(!present&&!departing)return;
  const c=this.c;c.save();
  if(it.parent===null&&it.height>0){
   c.fillStyle='#61452b22';c.beginPath();
   c.ellipse(it.contactX,it.contactY,it.width*(it.height>10?.25:.32),Math.max(1.4,it.width*.038),it.angle,0,2*Math.PI);c.fill();
  }
  let x=it.x,y=it.y,sx=1,sy=1,halo:HaloState|undefined,alpha=1;
  const isHint=hintId===it.id||(this.flashUntil>this.time&&this.flashIds.includes(it.id));
  if(departing&&this.time>=departing.start){
   const u=clamp01((this.time-departing.start)/liftTime);
   const spring=smooth((u-.17)/.83);
   sx=1.15-.10*spring;sy=.84+.29*spring;
   x+=departing.pullX*spring;y+=departing.pullY*spring;
   halo='lift';alpha=1-u*.18;
  }else if(this.pressed?.id===it.id){
   const squeeze=.32+.68*smooth((this.time-this.pressed.since)/.063);
   sx=1+.15*squeeze;sy=1-.16*squeeze;halo='press';
  }else if(isHint){halo='hint';alpha=.82+.18*Math.sin(this.time*4)}
  if(this.rejected?.id===it.id){
   const u=clamp01((this.time-this.rejected.at)/.22);x+=3.6*Math.sin(u*Math.PI*3)*(1-u);
  }
  this.resting(it,x,y,sx,sy,halo,alpha);c.restore();
 }
 private draw(){
  const c=this.c;
  if(this.mode==='map'){
   routeBook(c,campaign,this.done,this.recommended,this.postcards);
   this.soundButton(364,44,43);
   if(this.noteEnd>this.time){box(c,53,696,314,30,14,'#515a48');text(c,this.note,210,712,13,paper)}
   this.tex.uploadData(this.screen);return;
  }
  if(this.mode==='home'||this.mode==='loading'){
   homeDesk(c,this.first.room,this.postage,this.done.size,this.recommended,campaign[this.recommended-1].title);
   this.soundButton(254,36,42);
   if(this.mode==='loading'||this.noteEnd>this.time){const note=this.mode==='loading'?'Opening the room…':this.note;box(c,70,454,280,34,16,'#3c514ae8');fittedText(c,note,210,471,14,260,paper)}
   this.tex.uploadData(this.screen);return;
  }
  this.camera.begin(c);c.drawImage(this.room,0,0,W,H);
  const tutorial=this.level===1&&this.round.counts[0]<this.targets[0];
  const hint=(tutorial||this.idle>5)&&!this.pressed&&!this.flights.length&&this.mode==='play'
   ?this.pieces.find(it=>this.round.remaining.has(it.id)&&!this.round.blocked(it.id)&&(tutorial?it.cat===0:this.round.accepts(it.id))):null;
  for(const it of this.order)this.drawRoomPiece(it,hint?.id);
  if(hint&&tutorial&&this.idle>8)guideHand(c,hint.x+10,hint.y+4,this.time);
  for(const f of this.flights)if(f.fromRoom&&f.move.lane>=0)pickupCheck(c,f.x,f.y,this.time-f.start);
  if(this.ribbon&&this.ribbon.until>this.time){
   const a=this.pieces[this.ribbon.a],b=this.pieces[this.ribbon.b];
   c.save();c.globalAlpha=Math.min(.82,(this.ribbon.until-this.time)*3);
   c.lineWidth=2.2;c.lineCap='round';c.setLineDash([4,4]);c.strokeStyle='#efdf9b';
   c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-28,b.x,b.y);c.stroke();c.restore();
  }
  
  this.camera.end(c);
  if(this.level===2&&this.gestureHint&&this.idle>7&&this.idle<11&&!this.flights.length&&this.mode==='play'){
   const d=17+12*(.5-.5*Math.cos(this.time*3));guideHand(c,209-d,471+roomOffset+d,this.time,true);guideHand(c,211+d,470+roomOffset-d,this.time);
  }
  albumHeader(c,this.definition.title,this.sceneColor,!this.sound);
  for(let lane=0;lane<2;lane++){
   const cat=this.shown[lane],age=this.time-this.laneImpact[lane];
   const sample=this.orderPieces(cat)[0];
   orderSlip(c,lane,this.labels[cat]||'',this.numbers[cat]||0,this.targets[cat]||0,
    cat<0||this.round.counts[cat]===this.targets[cat]||this.seals.some(s=>s.lane===lane),impact(age),
    (x,y,width)=>{if(sample)this.sticker(sample.id,x,y,width);});
   basketGlints(c,this.laneX(lane),83,age,lane);
  }
  albumTray(c);
  const samples=this.orderSamples();
  if(this.mode==='play'&&this.time<this.noteEnd)roomTip(c,this.note);
  else{
   text(c,samples.length?'On the orders':'Holding tray',20,735,12,'#7c6256',700,'left');
   if(!samples.length)text(c,this.trayView.length+' / 5',108,735,12,'#8b746a',650);
   if(this.level===10){
    this.targets.forEach((target,i)=>{
     const x=150+14*i,lit=this.numbers[i]===target;
     box(c,x-2,728,4,2,1,'#825849');
     box(c,x-4,730,8,9,3,lit?'#f5c170':'#e2d1c3',lit?'#ad6952':'#bcaa9c');
     box(c,x-1,739,2,3,1,lit?'#db8b6a':'#cbb8a6');
    });
   }
   text(c,this.landed+' / '+this.pieces.length,398,735,12,'#795d4d',700,'right');
   box(c,274,732,72,5,3,'#ead9cc');
   if(this.landed)box(c,274,732,72*this.landed/this.pieces.length,5,3,'#a9bba1');
  }
  for(let i=0;i<5;i++){
   const x=this.slotX(i),warning=i===4&&this.trayView.length===4;
   if(samples.length){
    if(samples[i]!==undefined){
     const sample=this.pieces[samples[i]];
     this.sticker(sample.id,54+104*i,790,98);
    }
    continue;
   }
   box(c,x-33,757,66,58,14,warning?'#fae2d3':'#f6ecdf',warning?'#c48068':'#dcc8b4',1.3);
   c.save();c.setLineDash([2.4,3.6]);box(c,x-29,761,58,50,11,'transparent',warning?'#d49777':'#e2d0bd',1);c.restore();
   if(warning)text(c,'!',x,trayY,19,'#a05640');
   const id=this.trayView[i];if(id===undefined)continue;
   const waiting=this.flights.find(f=>f.piece===id&&!f.fromRoom);
   if(waiting?waiting.start<=this.time:!this.round.tray.includes(id))continue;
   const slide=this.traySlides.get(id);let center=x;
   if(slide){const t=Math.min(1,(this.time-slide.start)/.24);center=x+(slide.x-x)*(1-t)**2;if(t>=1)this.traySlides.delete(id)}
   const arrival=this.time-this.slotImpact[i],bounce=impact(arrival);
   c.save();c.translate(center,trayY+2.5*bounce);c.scale(1+.14*bounce,1-.23*bounce);this.sticker(id,0,0,62);c.restore();
   if(arrival>=0&&arrival<.98){
    const label=this.labels[this.pieces[id].cat];c.font='600 11px '+uiFont;const bw=c.measureText(label).width+14;
    c.save();c.globalAlpha=1-smooth((arrival-.73)/.25);
    const by=811-4*bounce;box(c,x-bw/2,by,bw,18,6,'#fff1d2','#a78357');
    text(c,label,x,by+9,11,'#744f34');c.restore();
   }
  }
  for(const f of this.flights){
   const depart=f.start+(f.fromRoom?liftTime:0);if(this.time<depart)continue;
   const t=clamp01((this.time-depart)/(f.end-depart)),toBag=f.move.lane>=0;
   const origin=f.fromRoom?this.camera.toScreen(f.x+f.pullX,f.y+f.pullY):f;
   if(toBag)trail(c,origin,f.tx,f.ty,t,f.piece);
   const q=deliveryPoint(origin,f.tx,f.ty,t,toBag),it=this.pieces[f.piece];
   const initial=f.fromRoom?it.width*this.camera.zoom:62,shrink=smooth(t),final=toBag?23:62;
   const width=initial+(final-initial)*shrink;
   const spring=1-smooth(t/.38);
   c.save();c.translate(q.x,q.y);c.rotate(it.angle*(1-shrink));c.scale(1+.05*spring,1+.13*spring);
   if(toBag&&t>.72)c.globalAlpha=1-.45*smooth((t-.72)/.28);
   this.icon(f.piece,0,0,width,0,true,this.assets,toBag?.85*(1-smooth(t/.62)):.30*(1-smooth(t/.26)));
   c.restore();
  }
  if(this.mode==='celebrate'){c.fillStyle='#173a423d';c.fillRect(0,0,W,H);confetti(c,this.time-this.phaseAt)}
  else if(this.mode!=='play')this.overlay();
  this.tex.uploadData(this.screen);
 }
 private overlay(){
  const c=this.c;c.fillStyle='#162e32aa';c.fillRect(0,0,W,H);
  if(this.mode==='won'){awardCard(c,this.pieces.length,this.level===10);return}
  box(c,48,272,324,310,19,paper,'#b9a780',2);box(c,68,292,284,5,2,mint);
  const pause=this.mode==='pause';
  this.uiIcon(pause?27:28,210,344,66);
  text(c,pause?'On a break':'Tray full',210,396,28,navy);
  text(c,pause?'Your items are right where you left them.':'Finish a bag to free up tray space.',210,433,14,'#636d60',500);
  box(c,82,463,256,46,12,navy);text(c,pause?'Resume':'Try Again',210,486,17,paper);
  if(pause){text(c,'Restart Room',210,530,14,terra);text(c,'Back to the album',210,558,14,mint)}
 }
 onDestroy(){this.unbindInput?.();this.halos.clear();this.music.dispose();this.frame?.destroy();this.tex?.destroy();if(this.audio)void this.audio.close()}
}
