const traditions=[
 ['伏羲','结网与八卦','传说伏羲观察天地万物，画出八卦，又结绳为网，用于渔猎。故事把认识自然与制作工具连在一起。'],
 ['女娲','补天','在补天的故事里，女娲炼五色石修补苍天，平息洪水。这个形象也出现在不同的创世传说里。'],
 ['神农','教民耕作','相传神农教人用耒耜耕种，并尝草木辨药性。农业和医药的起源在这里汇成一段叙事。'],
 ['黄帝','涿鹿之战','《五帝本纪》记黄帝与炎帝战于阪泉，又与蚩尤战于涿鹿。后世常用这些故事讲述部落联盟的形成。'],
 ['颛顼','高阳氏','《五帝本纪》将颛顼列在黄帝之后，叙述他治理四方、安排祭祀的事迹。'],
 ['帝喾','高辛氏','相传帝喾观察天象、安排节令。司马迁用他的故事讲述古人如何理解天时与民生。'],
 ['尧','访贤与授时','相传尧命羲、和观测日月星辰，确定四时，又询问谁能接掌天下。众人推举了舜。'],
 ['舜','禅让与治水','传统叙事中，尧考察舜之后把政事交给他。舜又任用禹治理水患，禹的故事从这里展开。']
]
export function Legends({start}:{start:()=>void}){
 return <article className="legends">
  <img src={import.meta.env.BASE_URL+'painted/legends.webp'} alt="上古传说山水图"/>
  <p>以下按传世文献讲述，不列确切年代。三皇有多种说法，此处采用伏羲、女娲、神农一说。五帝依《史记·五帝本纪》排列。</p>
  {traditions.map(([name,title,note],i)=><div key={name}>
   {(i===0||i===3)&&<h3>{i===0?'三皇':'五帝'}</h3>}
   <details open={i===0}><summary>{name}　·　{title}</summary><p>{note}</p></details>
  </div>)}
  <button className="entry" onClick={start}>进入大禹治水与夏代年表 →</button>
  <footer><a href="https://zh.wikisource.org/zh-hans/三皇本紀" target="_blank" rel="noreferrer">司马贞《三皇本纪》</a>　<a href="https://zh.wikisource.org/zh-hans/史記/卷001" target="_blank" rel="noreferrer">《史记·五帝本纪》</a></footer>
 </article>
}
