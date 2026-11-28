export type Item={id:number;cat:number;name:string;x:number;y:number;width:number;angle:number;under:number[];parent:number|null;contactX:number;contactY:number;height:number;depth:number};
export type Gate={item:number;key:number};
export type Move={piece:number;from:number;lane:number;slot:number;cat:number;count:number;next?:number};

export class Round {
 readonly remaining:Set<number>;
 tray:number[]=[];
 readonly counts:number[];
 readonly active=[0,1];
 readonly queues:number[][];
 status:'play'|'won'|'lost'='play';
 private mates=new Map<number,number>();

 constructor(private pieces:Item[], private targets:number[], queues:number[][]=[[2,4],[3]],
  readonly gates:Gate[]=[], pairs:[number,number][]=[], readonly leads:Record<number,number>={}){
  this.remaining=new Set(pieces.map(p=>p.id));
  this.counts=targets.map(()=>0);
  this.queues=queues.map(lane=>lane.slice());
  for(const [a,b] of pairs){this.mates.set(a,b);this.mates.set(b,a)}
 }
 get total(){return this.counts.reduce((a,b)=>a+b,0)}
 covering(id:number){return this.pieces.find(p=>this.remaining.has(p.id)&&p.under.includes(id))}
 seal(id:number){return this.gates.find(g=>g.item===id&&this.remaining.has(g.key))}
 mate(id:number){return this.mates.get(id)}
 private individuallyBlocked(id:number){return Boolean(this.covering(id)||this.seal(id))}
 blocked(id:number){
  const other=this.mate(id);
  return this.individuallyBlocked(id)||(other!==undefined&&this.remaining.has(other)&&this.individuallyBlocked(other));
 }
 leadPending(cat:number){return this.leads[cat]!==undefined&&this.counts[cat]===0}
 accepts(id:number){
  const cat=this.pieces[id].cat;
  return this.active.includes(cat)&&(!this.leadPending(cat)||this.leads[cat]===id);
 }
 private receive(id:number,from:number,moves:Move[]){
  const cat=this.pieces[id].cat,lane=this.active.indexOf(cat),count=++this.counts[cat];
  const next=count===this.targets[cat]?(this.queues[lane].shift()??-1):undefined;
  if(next!==undefined)this.active[lane]=next;
  moves.push({piece:id,cat,count,lane,from,next,slot:-1});
 }
 pick(id:number):Move[]{
  if(this.status!=='play'||!this.remaining.has(id)||this.blocked(id))return [];
  const mate=this.mates.get(id),batch=[id],moves:Move[]=[];
  if(mate!==undefined&&this.remaining.has(mate))batch.push(mate);
  for(const piece of batch){
   this.remaining.delete(piece);
   if(this.accepts(piece))this.receive(piece,-1,moves);
   else{
    moves.push({piece,from:-1,lane:-1,slot:this.tray.length,cat:this.pieces[piece].cat,count:0});
    this.tray.push(piece);
   }
  }
  let slot:number;
  while((slot=this.tray.findIndex(piece=>this.accepts(piece)))>=0){
   const [piece]=this.tray.splice(slot,1);this.receive(piece,slot,moves);
  }
  if(this.total===this.pieces.length)this.status='won';
  else if(this.tray.length>=5)this.status='lost';
  return moves;
 }
}

