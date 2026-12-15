/* Local QR encoder: fixed version 10-L, UTF-8 byte mode, mask 0. */
(function(){
"use strict";
function qrMatrix(text){
 const bytes=new TextEncoder().encode(text),n=57,capacity=274;
 if(bytes.length>271)throw Error("Pairing link too long");
 const bits=[];function add(v,k){for(let i=k-1;i>=0;i--)bits.push((v>>>i)&1)}
 add(4,4);add(bytes.length,16);for(const b of bytes)add(b,8);
 add(0,Math.min(4,capacity*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
 for(let k=0;data.length<capacity;k++)data.push(k%2?17:236);
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>>=1;a=(a<<1)^((a&128)?285:0)}return r}
 let poly=[1],root=1;for(let i=0;i<18;i++){const p=Array(poly.length+1).fill(0);poly.forEach((v,j)=>{p[j]^=v;p[j+1]^=mul(v,root)});poly=p;root=mul(root,2)}
 const blocks=[],ecc=[];let offset=0;
 for(const len of [68,68,69,69]){
  const b=data.slice(offset,offset+len);offset+=len;blocks.push(b);
  const a=[...b,...Array(18).fill(0)];for(let i=0;i<len;i++){const f=a[i];for(let j=0;j<poly.length;j++)a[i+j]^=mul(poly[j],f)}
  ecc.push(a.slice(len));
 }
 const code=[];for(let i=0;i<69;i++)for(const b of blocks)if(i<b.length)code.push(b[i]);for(let i=0;i<18;i++)for(const b of ecc)code.push(b[i]);
 const m=Array.from({length:n},()=>Array(n).fill(null));
 function set(x,y,v){if(x>=0&&y>=0&&x<n&&y<n)m[y][x]=v?1:0}
 for(const [x,y] of [[3,3],[n-4,3],[3,n-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(x+dx,y+dy,d!==2&&d!==4)}
 for(const y of [6,28,50])for(const x of [6,28,50]){
  if((x===6&&y===6)||(x===50&&y===6)||(x===6&&y===50))continue;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)
 }
 for(let i=8;i<n-8;i++){if(m[6][i]===null)set(i,6,i%2===0);if(m[i][6]===null)set(6,i,i%2===0)}
 const fmt=0x77c4,bit=(v,i)=>(v>>>i)&1;
 for(let i=0;i<=5;i++)set(8,i,bit(fmt,i));set(8,7,bit(fmt,6));set(8,8,bit(fmt,7));set(7,8,bit(fmt,8));for(let i=9;i<15;i++)set(14-i,8,bit(fmt,i));
 for(let i=0;i<8;i++)set(n-1-i,8,bit(fmt,i));for(let i=8;i<15;i++)set(8,n-15+i,bit(fmt,i));set(8,n-8,1);
 let rem=10;for(let i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1f25);const version=(10<<12)|rem;
 for(let i=0;i<18;i++){const a=n-11+i%3,b=Math.floor(i/3);set(a,b,bit(version,i));set(b,a,bit(version,i))}
 let idx=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<n;vert++){const y=((right+1)&2)===0?n-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(m[y][x]!==null)continue;const v=idx<code.length*8?bit(code[idx>>>3],7-(idx&7)):0;idx++;set(x,y,v^((x+y)%2===0?1:0))}}}
 if(idx!==code.length*8)throw Error("QR layout mismatch "+idx);
 return m;
}
function draw(canvas,text){const m=qrMatrix(text),scale=5,q=4,n=m.length;canvas.width=canvas.height=(n+q*2)*scale;const c=canvas.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle="#000";for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])c.fillRect((x+q)*scale,(y+q)*scale,scale,scale)}
window.DARTIQQR={draw,matrix:qrMatrix};
})();