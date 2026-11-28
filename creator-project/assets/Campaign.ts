import { ImageAsset, resources } from 'cc';
import type { Item, Gate } from './Level';
import { catAtlasCell, catAtlasFiles, catCatalog, catItemNames } from './CatItems';
import { catPositions } from './CatPositions';
import { roomRules, RoomRules } from './RoomRules';

export type RoomArt = {room: HTMLCanvasElement; props: HTMLCanvasElement[]; resting: HTMLCanvasElement[]};
export type RoomDefinition = {
 id:number; title:string; brief:string; items:Item[]; paintOrder:Item[]; categories:string[]; quotas:number[]; queues:number[][];
 gates:Gate[]; pairs:[number,number][]; leads:Record<number,number>; art:(scale:number)=>Promise<RoomArt>;
};

const titles=['Retro Family Room','Hot Pot Counter','Palace Study','Seaside Loft','Family Sewing Room','Dumpling Kitchen','Lantern Gallery','Aquarium Café','Tea Pantry','Festival Courtyard'];
const help=[
 'Tap a piece that matches either order. The tray can hold five waiting pieces.',
 'Pinch or scroll to zoom. Drag to explore the counter.',
 'Collect the tassel keys to release the sealed pieces.',
 'Free both members of a pair, then tap either one.',
 'Move the front pieces to reach the ones tucked behind.',
 'Look for keys and matching pairs. Keep a tray slot open.',
 'Some keys release other keys. Tap a sealed piece to find its key.',
 'Look for the exact first piece pictured on the order.',
 'Find the first piece in each order and alternate between the two.',
 'Free the pairs and collect the keys. Each finished order lights a lantern.'
];

const stageTop=105, stageHeight=609;
function canvas(width:number,height:number){
 const result=document.createElement('canvas');
 result.width=width;result.height=height;return result;
}
const atlases=new Map<string,Promise<CanvasImageSource>>();
function image(path:string):Promise<CanvasImageSource>{
 return new Promise((resolve,reject)=>resources.load('album/'+path,ImageAsset,(err,asset)=>{
   if(err)reject(err);else resolve(asset.data as CanvasImageSource);
 }));
}
function atlas(index:number):Promise<CanvasImageSource>{
 const name=catAtlasFiles[index];
 let pending=atlases.get(name);
 if(!pending){
  pending=image(name).catch(error=>{atlases.delete(name);throw error;});
  atlases.set(name,pending);
 }
 return pending;
}
function makeDefinition(rules:RoomRules):RoomDefinition {
 const {id,stacks,quotas,queues,pairs,gates,leads}=rules;
 const catalog=catCatalog[id],anchors=catPositions[id],ordinal=quotas.map(()=>0);
 let nextAnchor=0;
 const graphics:number[]=[],group:number[]=[],items:Item[]=[];
 const artworkOrder=new Map(rules.paintOrder.map((id,rank)=>[id,rank]));
 stacks.forEach(([cat,parent,under],id)=>{
   const icons=catalog.icons[cat],graphic=icons[ordinal[cat]++%icons.length];
   graphics.push(graphic);
   const slot=parent===null?nextAnchor++:group[parent];
   group.push(slot);
   const [u,v]=anchors[slot],depth=parent===null?0:items[parent].depth+1;
   const footY=stageTop+v*stageHeight;
   const width=(29+v*17)*(1-Math.min(.17,.05*depth));
   const facing=u>.79?-1:u<.21?1:slot%2?-1:1;
   // Fan the pieces of a pile slightly so the edge of each silhouette stays visible.
   const offset=depth===0?0:facing*(depth===1?8:depth===2?-7:13);
   const sibling=parent===null?0:items.filter(it=>it.parent===parent).length;
   const x=Math.max(width*.46,Math.min(420-width*.46,u*420+offset-sibling*facing*15));
   const contactY=footY+depth*2.2+sibling*1.8;
   const angle=(((slot*5+id*3)%7)-3)*Math.PI/180;
   items.push({id,cat,parent,under,depth,name:catItemNames[graphic],x,y:contactY,contactX:x,
     contactY,width,angle,height:0});
 });
 const paintOrder=items.slice().sort((a,b)=>anchors[group[a.id]][1]-anchors[group[b.id]][1]
   || group[a.id]-group[b.id] || artworkOrder.get(a.id)!-artworkOrder.get(b.id)!);
 async function art(scale:number):Promise<RoomArt>{
  const sources=Array.from(new Set(graphics.map(id=>Math.floor(id/16))));
  const [background,sheets]=await Promise.all([image('room'+rules.id),Promise.all(sources.map(atlas))]);
  const room=canvas(Math.round(420*scale),Math.round(840*scale)),rc=room.getContext('2d')!;
  rc.scale(scale,scale);rc.drawImage(background,0,stageTop,420,stageHeight);
  const cells=new Map<number,{sprite:HTMLCanvasElement;foot:number[]}>();
  const props=graphics.map((graphic,i)=>{
   let cell=cells.get(graphic);
   if(!cell){
    const sprite=canvas(192,160),ctx=sprite.getContext('2d')!;
    const col=graphic%4,row=Math.floor(graphic%16/4);
    ctx.drawImage(sheets[sources.indexOf(Math.floor(graphic/16))],col*catAtlasCell,row*catAtlasCell,
      catAtlasCell,catAtlasCell,16,0,160,160);
    const pixels=ctx.getImageData(0,0,192,160).data,foot:number[]=[];
    for(let x=0;x<192;x++){
     for(let y=159;y>=0;y--)if(pixels[(y*192+x)*4+3]>127){foot.push(x-95.5,y-79.5);break;}
    }
    cell={sprite,foot};cells.set(graphic,cell);
   }
   const item=items[i],sin=Math.sin(item.angle),cos=Math.cos(item.angle);
   let lowest=0;
   for(let k=0;k<cell.foot.length;k+=2)lowest=Math.max(lowest,cell.foot[k]*sin+cell.foot[k+1]*cos);
   item.height=lowest*item.width/192;item.y=item.contactY-item.height;
   return cell.sprite;
  });
  return {room,props,resting:props};
 }
 return {id,title:titles[id-1],brief:help[id-1],items,paintOrder,categories:catalog.categories,
  quotas,queues,pairs,gates,leads,art};
}
export const campaign=roomRules.map(makeDefinition);
