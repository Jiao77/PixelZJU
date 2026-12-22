import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const data=f=>readFileSync(f).toString('base64')
const fonts='node_modules/@fontsource/',pixel='fusion-pixel-12px-proportional-sc'
const code=await build({absWorkingDir:process.cwd(),entryPoints:['main.js'],write:false,format:'iife',bundle:true,minify:true,target:'es2022',legalComments:'inline'})
const html=read('template.html').replace('PIXELFONT',data(fonts+pixel+'/files/'+pixel+'-latin-400-normal.woff2')).replace('SCROLLFONT',data('scroll.woff')).replace('/*STYLE*/',()=>read('style.css')+read('hud.css')+read('atlas.css')+read('journal.css')+read('team.css')+read('travel.css')).replace('/*CODE*/',()=>code.outputFiles[0].text)
const licenses=[read(fonts+pixel+'/LICENSE'),read(fonts+'ma-shan-zheng/LICENSE'),read('node_modules/three/LICENSE'),read('node_modules/tinyqueue/LICENSE')].join('\n')
mkdirSync('../public',{recursive:true})
const page=html.replace('<!--LICENSES-->',()=>'<!--\n'+licenses+'\n-->')
writeFileSync('../public/index.html',page)
mkdirSync('../outputs',{recursive:true})
writeFileSync('../outputs/像素浙大-玉泉DLC.html',page.replace('<body>','<body data-offline>'))
