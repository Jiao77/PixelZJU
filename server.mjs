import {readFile} from 'node:fs/promises'
import {gameServer} from './game.mjs'

const {HOST='127.0.0.1',PORT='18787',ORIGIN='http://127.0.0.1:'+PORT}=process.env
if(!/^\d+$/.test(PORT)||Number(PORT)<1||Number(PORT)>65535)throw Error('PORT 必须为 1 至 65535 的整数')
const url=new URL(ORIGIN)
if(!['https:','http:'].includes(url.protocol)||url.origin!==ORIGIN)throw Error('ORIGIN 应只含协议、主机名和可选端口')
const html=await readFile(new URL('./public/index.html',import.meta.url))
const {server,stop}=gameServer({html,origin:ORIGIN})
server.listen(Number(PORT),HOST,()=>console.log('像素浙大已启动',HOST+':'+PORT,ORIGIN))
process.once('SIGINT',stop)
process.once('SIGTERM',stop)
