const fs=require('fs'),sharp=require('../asceluem/node_modules/sharp');
(async()=>{
 const b=fs.readFileSync('review/elm.glb'), len=b.readUInt32LE(12), j=JSON.parse(b.toString('utf8',20,20+len));
 const bytes=i=>{const v=j.bufferViews[i],p=28+len+v.byteOffset;return b.subarray(p,p+v.byteLength)};
 const arr=(i,T)=>new T(Uint8Array.from(bytes(i)).buffer);
 const pos=arr(0,Float32Array), norm=arr(1,Float32Array), uv=arr(2,Float32Array), idx=arr(3,Uint32Array);
 const {data:tex,info}=await sharp(bytes(4)).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const n=384, tiles=[];
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  const pitch=row*Math.PI/4,yaw=col*1.57+.24,cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const verts=[],zbuf=new Float32Array(n*n).fill(-Infinity), pixels=Buffer.alloc(n*n*4);
  for(let v=0;v<pos.length;v+=3){
   const x=pos[v],y=pos[v+1],z=pos[v+2],f=x*sn+z*cs;
   verts.push([n*(.5+.445*(x*cs-z*sn)),n*(.5-.445*(y*cp-f*sp)),f*cp+y*sp,.78+.27*Math.max(0,-norm[v]*.38+norm[v+1]*.84+norm[v+2]*.39)]);
  }
  for(let i=0;i<idx.length;i+=3){
   const [ia,ib,ic]=idx.subarray(i,i+3),[a,b,c]=[verts[ia],verts[ib],verts[ic]];
   const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(det)<.01)continue;
   for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<=Math.min(n-1,Math.ceil(Math.max(a[1],b[1],c[1])));y++)
    for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<=Math.min(n-1,Math.ceil(Math.max(a[0],b[0],c[0])));x++){
     const w=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/det;
     const t=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/det,u=1-w-t;if(Math.min(w,t,u)<0)continue;
     const z=w*a[2]+t*b[2]+u*c[2], at=y*n+x;if(z<=zbuf[at])continue;zbuf[at]=z;
     const tx=Math.min(info.width-1,Math.max(0,Math.floor((uv[ia*2]*w+uv[ib*2]*t+uv[ic*2]*u)*info.width)));
     const ty=Math.min(info.height-1,Math.max(0,Math.floor((uv[ia*2+1]*w+uv[ib*2+1]*t+uv[ic*2+1]*u)*info.height)));
     const light=w*a[3]+t*b[3]+u*c[3];for(let k=0;k<3;k++)pixels[at*4+k]=Math.min(255,tex[(ty*info.width+tx)*info.channels+k]*light);
     pixels[at*4+3]=255;
    }
  }
  tiles.push({input:await sharp(pixels,{raw:{width:n,height:n,channels:4}}).png().toBuffer(),left:col*n,top:row*n})
 }
 await sharp({create:{width:n*4,height:n*3,channels:4,background:'#0000'}}).composite(tiles).webp({quality:91,alphaQuality:100}).toFile('asceluem/public/media/elm.webp');
})();

