import {box, fittedText, text} from './Illustration';

type C = CanvasRenderingContext2D;

const cocoa = '#785547';
const paper = '#fff6ef';
const rounded = '"Arial Rounded MT Bold", "Trebuchet MS", "Segoe UI", sans-serif';
const plaque = new Path2D(
    'M121 17 Q124 16 133 16 L147 16 L155 5 Q158 .7 162 3 L174 16 ' +
    'Q205 15.6 246 16 L255 4 Q259 .8 262 4 L272 16 L291 16 ' +
    'Q307 16 307 28 L307 41 Q307 51 297 51 L121 51 ' +
    'Q112 51 112 41 L112 28 Q112 20 121 17 Z'
);
const fish = new Path2D(
    'M-11 0 Q-4 -5 3 -3 L8 -7 L8 -2 L12 0 L8 3 L8 6 L3 3 ' +
    'Q-4 5 -11 .6 Q-12 0 -11 0 Z'
);
const albumCover = new Path2D('M-11 -7.6 Q-6 -9 0 -5.8 Q6 -9 11 -7.6 L11 7 Q5 5.4 0 8.8 Q-6 5.7 -11 7 Z');
const albumPages = new Path2D('M-9 -8.9 Q-5 -9.9 0 -6.7 Q5 -9.9 9 -8.9 L9 5.5 Q4 4.1 0 7 Q-4 4.3 -9 5.5 Z');
const speaker = new Path2D('M-9 -3.8 L-5 -3.8 L.5 -8.5 Q2 -9 2 -7.4 L2 7.4 Q2 9 .5 8 L-5 3.7 L-9 3.7 Z');
const soundWaves = new Path2D('M5 -3.8 Q9 0 5 4 M8 -7 Q14 -.1 8 7');
const cat = new Path2D('M-12 -2 L-11 -9 Q-10 -11 -8 -9 L-5 -6 Q0 -8 5 -6 L9 -9 Q11 -10 11 -7 L12 0 Q12 7 1 8 Q-10 8 -12 1 Z');
const pad = new Path2D('M-4 2 C-5 0 -3 -3 -1 -3 Q1 -5 3 -2 C6 0 6 3 3 3 Q1 2 -.8 3 Q-3 4 -4 2 Z');
const check = new Path2D('M-5 0 L-1 4 L7 -5');

function paint(c:C, path:Path2D, fill:string, stroke='', width=1){
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
}

function headerButton(c:C, x:number, kind:'album'|'speaker'|'muted'|'pause'){
    c.save();
    c.translate(x,32);
    box(c,-16,-14.2,32,30.2,9,'#c7a78e');
    box(c,-16,-16,32,30.5,9,paper,cocoa,1.4);
    if(kind==='album'){
        paint(c,albumCover,'#94b8a7',cocoa,1.35);
        paint(c,albumPages,'#f6e4c3',cocoa,1.2);
        paint(c,new Path2D('M0 -6.5 L0 6.5 M-7 -5.7 L-3 -4.8 M3 -4.8 L7 -5.7 M3 -2.5 L7 -3.3'),'',cocoa,.9);
    }else if(kind==='pause'){
        box(c,-6.5,-6.8,4.3,13.4,1.5,'#d99771',cocoa,1.25);
        box(c,2.1,-6.8,4.3,13.4,1.5,'#d99771',cocoa,1.25);
    }else{
        paint(c,speaker,'#e8b191',cocoa,1.45);
        if(kind==='speaker')paint(c,soundWaves,'',cocoa,1.4);
        else paint(c,new Path2D('M5 -3.2 L10.5 3.3 M10.5 -3.2 L5 3.3'),'',cocoa,1.6);
    }
    c.restore();
}

export function albumHeader(c:C, title:string, sceneColor:string, muted:boolean){
    c.save();
    c.lineCap='round';c.lineJoin='round';
    c.fillStyle=sceneColor;c.fillRect(0,0,420,105);
    c.save();
    c.globalAlpha=.23;
    for(let i=0;i<14;i++){
        const x=(i%7)*73-10+(i<7?0:32);
        const y=i<7?10+(i%3)*4:47+(i%4)*5;
        c.save();c.translate(x,y);c.rotate(i%2?.12:-.12);c.scale(i%3===0?1.8:1.2,.86);
        paint(c,fish,'#fffdf2');c.restore();
    }
    c.restore();
    c.save();c.translate(0,2.4);paint(c,plaque,'#bfa189');c.restore();
    paint(c,plaque,'#fff4ee',cocoa,1.7);
    paint(c,new Path2D('M154 13.7 L158 7.7 Q159.4 5.8 161.1 7.9 L165.9 14 Z M253.4 14 L258.3 7.6 Q259.6 6 261 8.2 L265.3 14 Z'),'#ebd4c8');
    c.font='900 20px '+rounded;
    const size=Math.min(20,20*174/Math.max(1,c.measureText(title).width));
    c.font='900 '+size+'px '+rounded;
    c.textAlign='center';c.textBaseline='middle';
    c.lineWidth=3.1;c.strokeStyle='#785343';c.strokeText(title,210,34.2);
    c.fillStyle='#fffbf4';c.fillText(title,210,34.2);
    headerButton(c,32,'album');
    headerButton(c,345,muted?'muted':'speaker');
    headerButton(c,390,'pause');
    c.restore();
}

export function orderSlip(c:C,lane:number,category:string,count:number,quota:number,sealed:boolean,
    bounce:number,drawSample:(x:number,y:number,width:number)=>void){
    const x=lane===0?10:214;
    const tint=lane===0?'#f1c2aa':'#bfd4bf';
    const accent=lane===0?'#c48363':'#729380';
    c.save();c.lineJoin='round';c.lineCap='round';
    c.translate(x+98,96);
    c.scale(1+.02*bounce,1-.055*bounce);
    c.translate(-98,-96);
    box(c,0,64,196,36,9,'#c4a88f');
    box(c,0,62.3,196,36.4,9,'#fff8f0',cocoa,1.35);
    box(c,4.2,65.4,34.5,30.5,7.4,tint);
    if(sealed){
        c.save();c.translate(22,81);paint(c,check,'','#5e806a',2.6);c.restore();
        text(c,'Packed',48,81,15,'#625448',750,'left',rounded);
    }else{
        drawSample(22,80,32);
        fittedText(c,category,47,78,15,84,'#654a3e',750,'left',rounded);
        box(c,47,90,83,2.8,1.4,'#eadbca');
        if(count>0&&quota>0)box(c,47,90,83*Math.min(1,count/quota),2.8,1.4,accent);
        box(c,137.5,68.5,51,23,8.5,'#f7eee2');
        fittedText(c,count+' / '+quota,163,80,14,44,'#6c5043',750,'center',rounded);
    }
    c.restore();
}

export function albumTray(c:C){
    c.save();c.lineCap='round';c.lineJoin='round';
    c.fillStyle='#fcf3ee';c.fillRect(0,714,420,126);
    c.save();
    c.beginPath();c.rect(0,719,420,121);c.clip();
    c.globalAlpha=.33;
    for(let row=0;row<3;row++){
        for(let col=0;col<7;col++){
            c.save();
            c.translate(col*73+(row%2?35:2),732+row*53+(col%2)*7);
            c.rotate((col%3-1)*.15);
            if((col+row)%3===0)paint(c,cat,'','#e9d8cc',1.5);
            else if((col+row)%3===1)paint(c,fish,'#f0e1d6');
            else{
                paint(c,pad,'#ecdacf');
                c.fillStyle='#ecdacf';
                for(let toe=0;toe<3;toe++){
                    c.beginPath();c.ellipse(-4+toe*3.4,-4.2-(toe%2)*1.1,1.1,1.55,(toe-1)*.35,0,Math.PI*2);c.fill();
                }
            }
            c.restore();
        }
    }
    c.restore();
    c.fillStyle='#cfb4a2';c.fillRect(0,714,420,1.6);
    c.fillStyle='#eee0d3';c.fillRect(0,715.6,420,2.8);
    c.fillStyle='#fffaf4';c.fillRect(0,718.4,420,1.5);
    c.restore();
}
