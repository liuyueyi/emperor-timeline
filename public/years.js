{
 const form=document.querySelector('form')
 const {era,year}=form.elements
 const records=JSON.parse(document.querySelector('#records').textContent)
 const results=document.querySelector('section')
 const bounds=()=>{year.max=era.value==='1'?'1912':'2080'}
 function show(y){
  results.replaceChildren()
  if(!Number.isInteger(y)||!y||y < -2080||y>1912)return
  era.value=y<0?'-1':'1'
  bounds()
  year.value=Math.abs(y)
  const heading=document.createElement('h2')
  heading.textContent=(y<0?'公元前':'公元')+Math.abs(y)+'年'
  results.append(heading)
  const article=document.querySelector('a[data-year="'+y+'"]')
  if(article){
   const link=document.createElement('a')
   link.href=article.href
   link.textContent='查看本年独立年表与资料出处 →'
   results.append(link)
  }
  records.forEach((rows,i)=>{
   const matches=rows.filter(r=>r.year<=y&&y<=r.end)
   const title=document.createElement('h3')
   title.textContent=(i?'历史事件':'君主记录')+' · '+matches.length+' 条'
   results.append(title)
   if(!matches.length)results.append('本站暂未收录该年的相关记录。')
   for(const row of matches){
    const link=document.createElement('a')
    link.href=row.file
    link.textContent=row.name
    results.append(link)
   }
  })
  const timeline=document.createElement('a')
  timeline.href='./?view=world&year='+y
  timeline.textContent='在时间轴上查看这一年 →'
  results.append(document.createElement('hr'),timeline)
 }
 function restore(){
  const value=new URLSearchParams(location.search).get('year')
  show(value===null?755:Number(value))
 }
 era.addEventListener('change',bounds)
 form.addEventListener('submit',event=>{
  event.preventDefault()
  const y=Number(era.value)*Number(year.value)
  history.pushState(null,'','?year='+y)
  show(y)
 })
 window.addEventListener('popstate',restore)
 form.hidden=false
 restore()
}
