import {useState} from 'react'
import {clearPersonal,initialProfile,validateProfile,type Profile} from './customSpeech.ts'
import type {Guide} from './Narrator.tsx'
import {voices} from './voices.ts'

export function VoiceSource({guide:g}:{guide:Guide}){
 const [custom,edit]=useState(!!g.profile)
 const [draft,update]=useState<Profile>(g.profile??initialProfile)
 const [message,notice]=useState('')
 const mimo=draft.type==='mimo'
 const change=(values:Partial<Profile>)=>{update({...draft,...values});notice('')}
 function apply(){
  try{
   const settings=validateProfile(draft)
   g.configure(settings)
   update(settings)
   notice('已启用个人服务，仅在本页有效。')
  }catch(e){notice((e as Error).message)}
 }
 return <div className="voice-source">
  <div className="source-tabs">
   <button aria-pressed={!custom} onClick={()=>{edit(false);g.configure(null);update(initialProfile);notice('')}}>官方 MiMo</button>
   <button aria-pressed={custom} onClick={()=>edit(true)}>自配 AI TTS</button>
  </div>
  {!custom?<><label className="voice-choice">讲解音色<select aria-label="讲解音色" value={g.voice} onChange={e=>g.changeVoice(e.target.value)}>
   {Object.entries(voices).map(([id,name])=><option key={id} value={id}>{id==='standard'?'MiMo 默认':name}</option>)}
  </select></label>
  <small>优先播放本地录音。默认「苏打」，其他音色缺少录音时仅本地服务支持按需合成。</small></>:<>
   <small>{g.profile?'当前使用个人服务':'当前使用官方 MiMo，应用后切换'}</small>
   <label>接口类型<select aria-label="接口类型" value={draft.type} onChange={e=>{
    update(e.target.value==='mimo'?{...initialProfile,type:'mimo',model:'mimo-v2.5-tts',voice:'苏打'}:initialProfile)
    notice('')
   }}><option value="speech">OpenAI 兼容</option><option value="mimo">个人 MiMo</option></select></label>
   {!mimo&&<>
    <label className="service-url">语音接口地址<input type="url" autoComplete="off" placeholder="https://…/v1/audio/speech" value={draft.endpoint} onChange={e=>change({endpoint:e.target.value,token:''})}/></label>
    <label>模型<input autoComplete="off" value={draft.model} onChange={e=>change({model:e.target.value})}/></label>
   </>}
   <label>音色{mimo?<select value={draft.voice} onChange={e=>change({voice:e.target.value})}>{Object.values(voices).map(n=><option key={n}>{n}</option>)}</select>:<input autoComplete="off" value={draft.voice} onChange={e=>change({voice:e.target.value})}/>}</label>
   <label>API Key<input type="password" autoComplete="off" value={draft.token} placeholder={mimo?'个人密钥':'无鉴权可留空'} onChange={e=>change({token:e.target.value})}/></label>
   <small>仅使用可信服务。浏览器会将讲解文本和个人密钥直发至{mimo?' api.xiaomimimo.com':'填写的地址'}，需支持跨域访问。音频缓存在本机，密钥刷新即清除。</small>
   <div className="source-controls">
    <button onClick={()=>clearPersonal().then(()=>notice('个人音频缓存已清除。'),()=>notice('无法访问浏览器缓存。'))}>清空个人缓存</button>
    <button onClick={apply}>应用个人配置</button>
   </div>
   <small role="status">{message}</small>
  </>}
 </div>
}
