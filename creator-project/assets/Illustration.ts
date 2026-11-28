type C=CanvasRenderingContext2D;
export function box(c:C,x:number,y:number,w:number,h:number,r:number,fill:string,stroke='',lw=1){
 const p=new Path2D();const v=Math.min(r,w/2,h/2);p.moveTo(x+v,y);p.arcTo(x+w,y,x+w,y+h,v);p.arcTo(x+w,y+h,x,y+h,v);p.arcTo(x,y+h,x,y,v);p.arcTo(x,y,x+w,y,v);p.closePath();c.fillStyle=fill;c.fill(p);if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(p)}
}
export const uiFont='"Segoe UI", Arial, sans-serif';
export function text(c:C,t:string,x:number,y:number,size:number,col:string,weight=600,align:CanvasTextAlign='center',family=uiFont){
 c.fillStyle=col;c.font=weight+' '+size+'px '+family;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y)
}
export function fittedText(c:C,t:string,x:number,y:number,size:number,maxWidth:number,col:string,weight=600,align:CanvasTextAlign='center',family=uiFont){
 c.font=weight+' '+size+'px '+family;
 const width=c.measureText(t).width;
 const fitted=width>maxWidth?size*maxWidth/width:size;
 text(c,t,x,y,fitted,col,weight,align,family);
}

