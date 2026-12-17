import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {KnowledgeCard} from './KnowledgeCard.tsx'
import {SelectionCard} from './SelectionCard.tsx'

function AboutCards(){
 const [quote,setQuote]=useState('')
 return quote?<KnowledgeCard quote={quote} close={()=>setQuote('')}/>:<SelectionCard open={setQuote}/>
}
createRoot(document.getElementById('cards')!).render(<AboutCards/>)
