(function(root){
const F=[{n:'minute',lo:0,hi:59},{n:'hour',lo:0,hi:23},{n:'day of month',lo:1,hi:31},{n:'month',lo:1,hi:12},{n:'day of week',lo:0,hi:6}];
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],DOW=['sun','mon','tue','wed','thu','fri','sat'];
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'],DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function field(s,i){const f=F[i];const set=new Set();
 for(const part of s.split(',')){let [range,step]=part.split('/');step=step===undefined?1:Number(step);if(!Number.isInteger(step)||step<1)throw new Error('Bad step in '+f.n);
  let a,b;if(range==='*'){a=f.lo;b=f.hi}else{const p=range.split('-');const cv=x=>{let v=x.toLowerCase();if(i===3&&MON.includes(v))return MON.indexOf(v)+1;if(i===4&&DOW.includes(v))return DOW.indexOf(v);if(!/^\d+$/.test(v))throw new Error('Bad value "'+x+'" in '+f.n);v=Number(v);if(i===4&&v===7)v=0;return v};a=cv(p[0]);b=p.length>1?cv(p[1]):(step>1?f.hi:a)}
  if(a<f.lo||b>f.hi+(i===4?0:0)||a>b)throw new Error(`Out of range in ${f.n}: ${range} (allowed ${f.lo}-${f.hi})`);
  for(let v=a;v<=b;v+=step)set.add(v)}
 return {set,star:s==='*'}}
function parse(expr){const p=expr.trim().split(/\s+/);if(p.length!==5)throw new Error('Need 5 fields: minute hour day-of-month month day-of-week');return p.map((x,i)=>field(x,i))}
function matches(c,d){return c[0].set.has(d.getMinutes())&&c[1].set.has(d.getHours())&&c[3].set.has(d.getMonth()+1)&&
 ((c[2].star||c[4].star)?(c[2].set.has(d.getDate())&&c[4].set.has(d.getDay())):(c[2].set.has(d.getDate())||c[4].set.has(d.getDay())))}
function next(expr,from,n){const c=parse(expr);const out=[];const d=new Date(from.getTime());d.setSeconds(0,0);d.setMinutes(d.getMinutes()+1);let guard=0;
 const dayOk=x=>(c[2].star||c[4].star)?(c[2].set.has(x.getDate())&&c[4].set.has(x.getDay())):(c[2].set.has(x.getDate())||c[4].set.has(x.getDay()));
 while(out.length<n&&guard++<2000000){
  if(!c[3].set.has(d.getMonth()+1)){d.setMonth(d.getMonth()+1,1);d.setHours(0,0,0,0);continue}
  if(!dayOk(d)){d.setDate(d.getDate()+1);d.setHours(0,0,0,0);continue}
  if(!c[1].set.has(d.getHours())){d.setHours(d.getHours()+1,0,0,0);continue}
  if(!c[0].set.has(d.getMinutes())){d.setMinutes(d.getMinutes()+1,0,0);continue}
  out.push(new Date(d.getTime()));d.setMinutes(d.getMinutes()+1)}
 return out}
const list=(set,names)=>[...set].sort((a,b)=>a-b).map(x=>names?names[x]:x);
function explain(expr){const c=parse(expr);const pad=x=>String(x).padStart(2,'0');const parts=[];
 const m=[...c[0].set].sort((a,b)=>a-b),h=[...c[1].set].sort((a,b)=>a-b);
 if(c[0].star&&c[1].star)parts.push('Every minute');
 else if(m.length===1&&h.length===1)parts.push(`At ${pad(h[0])}:${pad(m[0])}`);
 else if(c[1].star)parts.push(`At minute ${m.join(', ')} of every hour`);
 else if(c[0].star)parts.push(`Every minute during hour ${h.join(', ')}`);
 else parts.push(`At minute ${m.join(', ')} past hour ${h.join(', ')}`);
 if(!c[2].star)parts.push('on day '+[...c[2].set].sort((a,b)=>a-b).join(', ')+' of the month');
 if(!c[4].star)parts.push((c[2].star?'on ':'and on ')+list(c[4].set,DN).join(', '));
 if(!c[3].star)parts.push('in '+list(new Set([...c[3].set].map(x=>x-1)),MN).join(', '));
 return parts.join(' ')}
const api={parse,explain,next,matches};if(typeof module!=='undefined')module.exports=api;else root.CronX=api;
})(this);
