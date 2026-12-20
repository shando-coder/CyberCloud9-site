/* CD+G subcode renderer: 24-byte packets at 300 packets/second. */
class CDG {
  constructor(canvas,bytes){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.bytes=new Uint8Array(bytes);canvas.width=288;canvas.height=192;this.image=this.ctx.createImageData(288,192);this.reset();}
  reset(){this.pixels=new Uint8Array(300*216);this.palette=Array.from({length:16},()=>[0,0,0]);this.border=0;this.h=0;this.v=0;this.pos=0;this.dirty=true;}
  packet(p){
    const a=this.bytes;if((a[p]&63)!==9)return;
    const op=a[p+1]&63,d=p+4,mask=i=>a[d+i]&63,colour=i=>mask(i)&15;
    if(op===1){if(colour(1)===0){this.pixels.fill(colour(0));this.dirty=true;} }
    else if(op===2){this.border=colour(0);this.dirty=true;}
    else if(op===6||op===38){
      const c0=colour(0),c1=colour(1),row=(mask(2)&31)*12,col=mask(3)*6;
      if(row>=216||col>=300)return;
      for(let y=0;y<12;y++){const bits=mask(4+y);for(let x=0;x<6;x++){const i=(row+y)*300+col+x;const c=bits&(32>>x)?c1:c0;this.pixels[i]=op===38?this.pixels[i]^c:c;}}
      this.dirty=true;
    }else if(op===30||op===31){
      const offset=op===30?0:8;
      for(let i=0;i<8;i++){const value=(mask(i*2)<<6)|mask(i*2+1);this.palette[offset+i]=[((value>>8)&15)*17,((value>>4)&15)*17,(value&15)*17];}this.dirty=true;
    }else if(op===20||op===24){
      const hc=mask(1),vc=mask(2),dx=hc>>4&3,dy=vc>>4&3;
      this.h=Math.min(5,hc&7);this.v=Math.min(11,vc&15);
      const sx=dx===1?6:dx===2?-6:0,sy=dy===1?12:dy===2?-12:0;
      if(sx||sy){const prev=this.pixels.slice(),fill=colour(0);for(let y=0;y<216;y++)for(let x=0;x<300;x++){let xx=x-sx,yy=y-sy;if(op===24){xx=(xx+300)%300;yy=(yy+216)%216;}this.pixels[y*300+x]=(xx<0||xx>=300||yy<0||yy>=216)?fill:prev[yy*300+xx];}}this.dirty=true;
    }
  }
  render(time){const target=Math.min(Math.floor(Math.max(0,time)*300)*24,this.bytes.length-this.bytes.length%24);if(target<this.pos)this.reset();while(this.pos<target){this.packet(this.pos);this.pos+=24;}if(!this.dirty)return;
    const data=this.image.data;let i=0;
    for(let y=0;y<192;y++)for(let x=0;x<288;x++){
      const index=this.pixels[(y+12+this.v)*300+x+6+this.h]??this.border;
      const c=this.palette[index]||[0,0,0];data[i++]=c[0];data[i++]=c[1];data[i++]=c[2];data[i++]=255;
    }
    this.ctx.putImageData(this.image,0,0);this.dirty=false;
  }
}
if(typeof module!=='undefined')module.exports=CDG;
