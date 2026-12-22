import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const titles=['无穷弹珠','零号机','第一细胞','群星制造局','万物之树','一只两只三四亿']
const read=file=>readFileSync('src/'+file,'utf8')
mkdirSync('独立试玩',{recursive:true})
for(let n=0;n<=6;n++){
  const name=n?titles[n-1]:'增量游乐场'
  const scripts=['art.js','engine.js',...titles.map((_,i)=>i+1).filter(i=>!n||i===n).map(i=>'games/'+i+'.js'),'boot.js']
  const code=scripts.map(read).join('\n;\n')
  new Function(code)
  const html=read('shell.html').replace('%TITLE%',name).replace('%CSS%',()=>read('style.css')).replace('%SCRIPT%',()=>code)
  writeFileSync(n?'独立试玩/0'+n+'-'+name+'.html':'index.html',html)
  console.log(name,html.length)
}
