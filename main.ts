import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const D={e:'#DIV/0!'},V={e:'#VALUE!'},R={e:'#REF!'},N={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const isE=v=>v&&typeof v=='object'&&typeof v.e=='string';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d*(?::\$?[A-Z]\$?[1-9]\d*)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const fin=x=>Number.isFinite(x)?x:U;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const num=v=>typeof v=='number'?v:v===null?0:isE(v)?v:typeof v=='boolean'?(v?1:0):(m=>m?m[2]?+m[1]/100:+m[1]:V)(NT.exec(v));
const txt=v=>typeof v=='string'?v:v===null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const bol=v=>typeof v=='boolean'?v:isE(v)?v:v===null?false:typeof v=='number'?v!==0:(u=>u=='TRUE'?true:u=='FALSE'?false:V)(v.toUpperCase());
const ord=(a,b)=>{if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':false;if(b===null)b=typeof a=='number'?0:typeof a=='string'?'':false;let x=typeof a=='number'?0:typeof a=='string'?1:2,y=typeof b=='number'?0:typeof b=='string'?1:2;if(x!==y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):String(v===0?0:v);
function ps(src){
 const ts=[];let m,S=[],Q=[];TOK.lastIndex=0;
 while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
 let i=0;
 const op=v=>ts[i]&&ts[i][5]==v;
 const bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a};
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const s=t[3].replaceAll('$','').split(':'),a=at(s[0]);if(!s[1]){S.push(a);return['r',a[0],a[1]]}const b=at(s[1]),r=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];Q.push(r);return['g',r]}
  if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const g=[];for(;;){if(op(')'))break;g.push(cmp());if(!op(','))break;i++}i++;return['f',w,g]}if(w=='TRUE'||w=='FALSE')return['l',w=='TRUE'];return['m',w]}
  const e=cmp();i++;return e};
 const un=()=>{let a=op('-')||op('+')?['n',ts[i++][5],un()]:prim();while(op('%')){i++;a=['p',a]}return a};
 const cmp=bin(bin(bin(bin(bin(un,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 return[cmp(),S,Q];
}
function wb(text){
 const cells={};
 for(const line of text.split('\n')){
  if(!line)continue;
  let[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
  if(s[0]=='=')[x.a,x.S,x.Q]=ps(s.slice(1));
  else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells[r*32+c]=x;
 }
 const L=Object.values(cells).filter(x=>x.a);
 const dep=f=>{let o=[];for(const n of f.S){let g=cells[n[1]*32+n[0]];if(g&&g.a)o.push(g)}for(const r of f.Q)for(const g of L)if(g.c>=r[0]&&g.c<=r[2]&&g.r>=r[1]&&g.r<=r[3])o.push(g);return o};
 const circ=new Set();
 for(const f of L){let s=new Set([f]),q=dep(f),h=0;while(q.length){let w=q.pop();if(w===f){h=1;break}if(!s.has(w)){s.add(w);q.push(...dep(w))}}if(h)circ.add(f)}
 const get=(c,r)=>{let x=cells[r*32+c];if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return C;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
 const wh=v=>isE(v)?v:Math.trunc(v);
 const wn=x=>wh(num(ev(x)));
 const cc=(a,l,h)=>a.length<l||a.length>h;
 const rect=n=>n[0]=='g'?n[1]:n[0]=='r'?[n[1],n[2],n[1],n[2]]:null;
 const all=q=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
 const nums=a=>{let o=[];for(const n of a){let q=rect(n);for(const v of q?all(q):[num(ev(n))]){if(isE(v))return v;if(typeof v=='number'||!q)o.push(v)}}return o};
 const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){let x=l[k];if(x===null||isE(x)||typeof x!==typeof v)continue;let o=ord(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f};
 const sm=x=>x.reduce((s,y)=>s+y,0);
 const ag=(a,f,z)=>{let x=nums(a);return isE(x)?x:x.length?f(x):z};
 const side=(a,l)=>{if(cc(a,1,2))return V;let t=txt(ev(a[0]));if(isE(t))return t;let n=a.length>1?wn(a[1]):1;if(isE(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n)};
 const part=(a,k)=>{if(cc(a,1,1))return V;let n=num(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;let d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
 const F={__proto__:null,
  SUM:a=>ag(a,x=>fin(sm(x)),0),
  AVERAGE:a=>ag(a,x=>fin(sm(x)/x.length),D),
  MIN:a=>ag(a,x=>x.reduce((m,y)=>y<m?y:m,x[0]),0),
  MAX:a=>ag(a,x=>x.reduce((m,y)=>y>m?y:m,x[0]),0),
  COUNT:a=>{let n=0;for(const x of a){let q=rect(x);if(q){for(const v of all(q))if(typeof v=='number')n++}else{let v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||typeof v=='string'&&!isE(num(v)))n++}}return n},
  IF:a=>{if(cc(a,2,3))return V;let c=bol(ev(a[0]));return isE(c)?c:c?ev(a[1]):a.length>2?ev(a[2]):false},
  VLOOKUP:a=>{if(cc(a,3,4))return V;let v=ev(a[0]);if(isE(v))return v;if(v===null)return A;let q=rect(a[1]);if(!q)return V;let c=wn(a[2]);if(isE(c))return c;let p=a.length>3?bol(ev(a[3])):true;if(isE(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return R;let k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?A:get(q[0]+c-1,q[1]+k)},
  INDEX:a=>{if(cc(a,2,3))return V;let q=rect(a[0]);if(!q)return V;let r=wn(a[1]);if(isE(r))return r;let c=1;if(a.length>2){c=wn(a[2]);if(isE(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return get(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{if(cc(a,2,3))return V;let v=ev(a[0]);if(isE(v))return v;if(v===null)return A;let q=rect(a[1]);if(!q)return V;let t=1;if(a.length>2){t=wn(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return A;let k=look(v,all(q),t);return k<0?A:k+1},
  CONCAT:a=>{let s='';for(const x of a){let q=rect(x);for(const v of q?all(q):[ev(x)]){let t=txt(v);if(isE(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{if(cc(a,1,1))return V;let t=txt(ev(a[0]));return isE(t)?t:t.length},
  DATE:a=>{if(cc(a,3,3))return V;let p=[];for(const x of a){let v=wn(x);if(isE(v))return v;p.push(v)}let[y,m,d]=p;if(y<1900||y>9999)return U;let t=y*12+m-1,yy=Math.floor(t/12),s=Date.UTC(yy,t-yy*12,1)/864e5+25569+d-1;return s<61||s>2958465?U:s},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
 function ev(n){
  let k=n[0];
  if(k=='l')return n[1];
  if(k=='r')return get(n[1],n[2]);
  if(k=='g')return V;
  if(k=='m')return N;
  if(k=='n'){let v=ev(n[2]);if(n[1]=='+')return v;let x=num(v);return isE(x)?x:x==0?0:-x}
  if(k=='p'){let x=num(ev(n[1]));return isE(x)?x:x/100}
  if(k=='f'){let f=F[n[1]];return f?f(n[2]):N}
  return bin(n[1],ev(n[2]),ev(n[3]));
 }
 function bin(o,a,b){
  if(o=='&'){let s=txt(a);if(isE(s))return s;let t=txt(b);return isE(t)?t:s+t}
  if(['=','<>','<','>','<=','>='].includes(o)){if(isE(a))return a;if(isE(b))return b;let c=ord(a,b);return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
  let x=num(a);if(isE(x))return x;let y=num(b);if(isE(y))return y;
  if(o=='+')return fin(x+y);if(o=='-')return fin(x-y);if(o=='*')return fin(x*y);
  if(o=='/')return y==0?D:fin(x/y);
  if(x==0&&y==0)return U;if(x==0&&y<0)return D;
  let p=Math.pow(x,y);return Number.isNaN(p)?U:fin(p);
 }
 return L.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I).sort()){let d=O+'/'+id;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
