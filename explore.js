const rates=[0,.2,.5,.8]
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
const signed=n=>(n>0?'+':'')+n.toFixed(2)
const grid=byId('scales')
function compare(n){
 const scores=sizes[n].map(group=>group.map(pair=>pair[1]))
 const base=mean(scores[0])
 byId('budget').textContent=n.toLocaleString('en-US')+' training images · '+30000/n+' epochs · 1,000 updates'
 byId('paired').innerHTML=scores.map((a,i)=>{
 const gains=a.map((v,j)=>v-scores[0][j])
 return '<tr><th>'+rates[i]+'</th><td>'+mean(a).toFixed(2)+'%</td><td>'+signed(mean(a)-base)+'</td><td>'+(i?gains.filter(x=>x>0).length+' / 5':'—')+'</td></tr>'
 }).join('')
 for(const b of grid.querySelectorAll('button'))b.setAttribute('aria-pressed',b.value==n)
}
for(const n of Object.keys(sizes)){
 const b=document.createElement('button')
 b.value=n;b.textContent=(+n).toLocaleString('en-US')
 b.onclick=()=>compare(+n)
 grid.append(b)
}
compare(3000)
function breakdown(){
 const r=+byId('comparison').value
 byId('digitRows').innerHTML=Array.from({length:10},(_,d)=>{
 const rows=samples.filter(a=>a[0]===d)
 function recall(i){return 100*mean(rows.map(a=>[...a[2].slice(5*i,5*i+5)].filter(v=>+v===d).length/5))}
 const delta=recall(r)-recall(0)
 const errors=Array(10).fill(0)
 rows.forEach(a=>{for(const v of a[2].slice(5*r,5*r+5))if(+v!==d)errors[+v]++})
 const top=Math.max(...errors)
 return '<tr><th>'+d+'</th><td>'+recall(0).toFixed(2)+'</td><td>'+recall(r).toFixed(2)+'</td><td class="gain"><i style="background:'+(delta<0?'#f4c6ac':'#9fdec8')+';width:'+Math.min(49,Math.abs(delta)*16)+'%;'+(delta<0?'right':'left')+':50%"></i><span>'+signed(delta)+'</span></td><td>'+errors.flatMap((x,i)=>x===top?[i]:[]).join(' / ')+' ('+top+')</td></tr>'
 }).join('')
}
byId('comparison').onchange=breakdown
breakdown()
const csv=['images,epochs,p,seed,train_pct,test_pct']
for(const [n,groups] of Object.entries(sizes))groups.forEach((g,i)=>g.forEach(([train,test],seed)=>csv.push([n,30000/n,rates[i],seed,train,test].join(','))))
byId('csv').href=URL.createObjectURL(new Blob([csv.join('\n')],{type:'text/csv'}))
