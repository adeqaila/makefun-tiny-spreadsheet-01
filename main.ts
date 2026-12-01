import*as F from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const E=c=>({e:c,[Symbol.toPrimitive](){throw this}});
const isE=v=>v?.e>'',th=c=>{throw E(c)};
const V=()=>th('#VALUE!'),M=()=>th('#NUM!'),Z=()=>th('#DIV/0!'),J=()=>th('#N/A');
const fin=x=>isFinite(x)?x:M();
const U=v=>{v=v.trim();if(!v)V();return(v=v.endsWith('%')?v.slice(0,-1)/100:+v)===v?v:V();};
const W=v=>({v,[Symbol.toPrimitive]:h=>h>'r'?v:U(v)});
const rk=v=>typeof(v=v?.v??v)==='number'?0:typeof v==='string'?1:2;
const X=(v,d)=>{v=v?.v??v;if(isE(v))throw v;if(v&&v.r)V();return v??d;};
const K=(a,b)=>{a=X(a);b=X(b);a=a??[0,'',false][rk(b)];b=b??[0,'',false][rk(a)];const c=rk(a),d=rk(b);if(c-d)return c<d?-1:1;if(c===1)a=a.toLowerCase(),b=b.toLowerCase();return(a>b)-(a<b);};
function workbook(text){
const C=new Map(),ord=[];
for(const l of text.split('\n'))if(l){
const[ref,s]=l.split('\t'),[c,r]=at(ref),x={ref,c,r};
if(s[0]==='='){x.a=parse(s.slice(1));ord.push(x);}else x.v=s[0]==="'"?W(s.slice(1)):s==='TRUE'?true:s==='FALSE'?false:+s==s?+s:W(s);
C.set(r*32+c,x);}
function parse(src){const ts=[];let m,i=0;TOK.lastIndex=0;
for(;m=TOK.exec(src);)ts.push(m);
const op=v=>ts[i]?.[5]===v;
const bin=(n,o,c)=>()=>{let a=n();while(o.includes(ts[i]?.[5])){const p=ts[i++][5];a=c(p,a,n())}return a;};
const A=(p,f,g)=>p==='/'?`D(${f},${g})`:p==='^'?`P(${f},${g})`:`${f}${p} ${g}`;
const prim=()=>{const t=ts[i++];
if(t[1])return t[1];
if(t[2])return'W("'+t[2].slice(1,-1).replaceAll('"','\\"')+'")';
if(t[3]){let[p,q]=t[3].replace(/\$/g,'').split(':').map(at);q=q||p;if(q===p)return`get(${p[0]},${p[1]})`;return`({r:[0,${p[0]},${p[1]},${q[0]},${q[1]}]})`;}
if(t[4]){const w=t[4].toUpperCase();
if(!op('('))return{TRUE:'true',FALSE:'false'}[w]||`th('#NAME?')`;
const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;
if(w==='IF')return`(B(${a[0]})?${a[1]}:${a[2]??'false'})`;
return`FN.${w}([${a.join(',')}])`;}
const e=cmp();i++;return'('+e+')';};
const un=()=>{if(!op('-')&&!op('+'))return prim();const p=ts[i++][5],f=un();return(p==='+'?'':'-')+`N(${f})`;};
const pct=()=>{let a=un();for(;op('%');i++)a=`N(${a})/100`;return a;};
const cmp=bin(bin(bin(bin(bin(pct,['^'],A),['*','/'],A),['+','-'],A),['&'],(p,f,g)=>`W(S(${f})+S(${g}))`),['=','<>','<','>','<=','>='],(p,f,g)=>`K(${f},${g})${({'=':'===0','<>':'!==0'})[p]||p+'0'}`);
return cmp();}
const get=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(!x.a)return x.v;const s=x.a;x.a=0;x.v=E('#CIRC!');try{x.v=eval(s)??0}catch(e){x.v=e?.e?e:E('#NAME?')}return x.v;};
const N=v=>{v=X(v,0);if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;return U(v);};
const S=v=>{v=X(v,'');if(typeof v==='string')return v;if(typeof v==='boolean')return v?'TRUE':'FALSE';return v===0?'0':String(+v.toPrecision(15));};
const B=v=>{v=X(v,false);if(typeof v==='boolean')return v;if(typeof v==='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V();};
const D=(a,b)=>{a=N(a);b=N(b);return!b?Z():fin(a/b);};
const P=(a,b)=>{a=N(a);b=N(b);if(!a)return!b?M():b<0?Z():0;return(a=a**b)!==a?M():fin(a);};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(isE(x)||rk(x)!==rk(v))continue;const o=K(x,v);if(t){if(t>0?o<=0:o>=0)f=k;else break}else if(!o)return k;}return f;};
const all=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o;};
const nums=a=>{const o=[];for(const n of a){if(n&&n.r){for(const v of all(n.r)){if(isE(v))throw v;typeof v==='number'&&o.push(v);}}else o.push(N(n));}return o;};
const MM=(x,f)=>x.length?f(...x):0;
function side(a,l){const t=S(a[0]);const n=a.length>1?N(a[1])|0:1;if(n<0)V();return W(t.slice(l?0:-n||t.length,l?n:1/0));}
function part(a,k){let n=N(a[0]);if((n=n|0)<61||n>2958465)M();const s=new Date((n-25569)*864e5).toISOString();return[+s.slice(0,4),+s.slice(5,7),+s.slice(8,10)][k];}
const FN={
SUM:a=>fin(nums(a).reduce((s,y)=>s+y,0)),
AVERAGE:a=>{const x=nums(a);return x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):Z();},
MIN:a=>MM(nums(a),Math.min),
MAX:a=>MM(nums(a),Math.max),
COUNT:a=>{let n=0;for(const x of a){if(x&&x.r){for(const v of all(x.r))typeof v==='number'&&n++;continue;}try{if(x!==null){N(x);n++;}}catch{}}return n;},
VLOOKUP:a=>{const v=a[0];if(isE(v))throw v;if(v===null)J();const q=a[1]&&a[1].r;if(!q)V();const c=N(a[2])|0;const p=a.length>3?B(a[3]):true;if(c<1)V();if(c>q[3]-q[1]+1)th('#REF!');const k=look(v,all([0,q[1],q[2],q[1],q[4]]),p?1:0);if(k<0)J();return get(q[1]+c-1,q[2]+k);},
INDEX:a=>{const q=a[0]&&a[0].r;if(!q)V();let r=N(a[1])|0;let c=1;if(a.length>2)c=N(a[2])|0;else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1;}if(r<1||c<1)V();if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)th('#REF!');return get(q[1]+c-1,q[2]+r-1);},
MATCH:a=>{const v=a[0];if(isE(v))throw v;if(v===null)J();const q=a[1]&&a[1].r;if(!q)V();let t=a.length>2?N(a[2])|0:1;if(q[2]!==q[4]&&q[1]!==q[3])J();const k=look(v,all(q),t);if(k<0)J();return k+1;},
CONCAT:a=>{let s='';for(const x of a){for(const v of x&&x.r?all(x.r):[x])s+=S(v);}return W(s);},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>S(a[0]).length,
DATE:a=>{const[y,m,d]=a.map(x=>N(x)|0);if(y<1900||y>9999)M();const s=Date.UTC(y,m-1,d)/864e5+25569;return s<61||s>2958465?M():s;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
const fmt=v=>{if(isE(v))return v.e;if(v&&v.r)return'#VALUE!';v=v?.v??v;return typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v+'';};
return ord.map(x=>`${x.ref}\t${fmt(get(x.c,x.r))}\n`).join('');
}
for(const d of F.readdirSync(I)){const o=O+'/'+d;F.mkdirSync(o,{recursive:true});F.writeFileSync(o+'/values.txt',workbook(F.readFileSync(I+'/'+d+'/workbook.txt','utf8')));}
