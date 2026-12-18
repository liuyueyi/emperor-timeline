// Optional export tool. Install sharp locally before running.
import {createRequire} from 'node:module'
import {mkdirSync,readdirSync} from 'node:fs'
import {basename} from 'node:path'
const sharp=createRequire(import.meta.url)('sharp')
const dir='docs/painted'
mkdirSync('public/painted',{recursive:true})
for(const file of readdirSync(dir).filter(f=>f.endsWith('.png'))){
 const id=basename(file,'.png').replace('-concept','')
 const original=sharp(dir+'/'+file)
 const {width,height}=await original.metadata()
 if(Math.abs(width/height-3)>.05)throw Error(file+' unexpected aspect ratio '+width+'x'+height)
 const info=await original.resize(2172,724).webp({quality:88,effort:5}).toFile('public/painted/'+id+'.webp')
 console.log(id,width,height,info.size)
}
