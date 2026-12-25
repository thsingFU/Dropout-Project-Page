const byId=id=>document.getElementById(id)
let category=1,position=0,subset=[]
function paint(canvas,index){
 const ctx=canvas.getContext('2d')
 canvas.width=canvas.height=8
 for(const [i,pixel] of [...samples[index][1]].entries()){
   ctx.fillStyle='rgba(206,255,121,'+parseInt(pixel,17)/16+')'
   ctx.fillRect(i%8,i>>3,1,1)
 }
}
function show(at){
 position=(at+subset.length)%subset.length
 const index=subset[position], [label,,pred]=samples[index],seed=+byId('run').value
 paint(byId('digit'),index)
 byId('truth').textContent='Label · '+label
 for(const [id,value] of [['before',pred[seed]],['after',pred[seed+15]]]){
   byId(id).textContent=value
   byId(id).style.color=+value===label?'#ceff79':'#ffac92'
   byId(id+'Text').textContent=+value===label?'✓ Correct':'× Wrong'
 }
 byId('detail').textContent='Test image #'+(index+1)+'  /  Image '+(position+1)+' of '+subset.length
 const strip=byId('strip')
 strip.replaceChildren()
 const start=Math.floor(position/10)*10
 subset.slice(start,start+10).forEach((n,i)=>{
   const btn=document.createElement('button'),c=document.createElement('canvas')
   btn.className=start+i===position?'active':''
   btn.setAttribute('aria-label','Test image '+(n+1))
   paint(c,n);btn.append(c);btn.onclick=()=>show(start+i);strip.append(btn)
   if(btn.className)strip.scrollLeft=btn.offsetLeft-strip.offsetLeft-strip.clientWidth/2
 })
}
function filterCases(){
 const s=+byId('run').value,groups=[[],[],[],[]]
 samples.forEach(([y,,p],i)=>groups[2*(+p[s]===y)+(+p[s+15]===y)].push(i))
 byId('filters').replaceChildren()
 for(const j of [1,2,0,3]){
   const b=document.createElement('button')
   b.textContent=['Both wrong','Corrected','New errors','Both correct'][j]+' '+groups[j].length
   b.className=j===category?'active':''
   b.onclick=()=>{category=j;filterCases()}
   byId('filters').append(b)
 }
 subset=groups[category]
 byId('delta').textContent='Seed '+s+' · On 1,797 images, dropout corrected '+groups[1].length+' errors and introduced '+groups[2].length+' new errors. Accuracy change: '+((groups[1].length-groups[2].length)*100/samples.length).toFixed(2)+' percentage points.'
 show(0)
}
byId('run').onchange=filterCases
byId('prev').onclick=()=>show(position-1)
byId('next').onclick=()=>show(position+1)
filterCases()
