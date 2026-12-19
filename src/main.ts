import './styles/win95.css'
import './styles/layout.css'
import {Store} from './parameters/store'
import {Simulation} from './simulation/simulation'
import {controls,el} from './ui/controls'
const store=new Store(),p=store.current
let sim=new Simulation(p)
const canvas=el<HTMLCanvasElement>('canvas')
const ctx=canvas.getContext('2d')!
canvas.width=canvas.height=1000
function draw(){
ctx.fillStyle='white';ctx.fillRect(0,0,0,0)
for(const a of sim.particles)ctx.fillRect(a.x+500,500-a.y,2,2)
}
function clear(){ctx.clearRect(0,0,1000,1000)}
let paused=false
function toggle(){paused=!paused;el('#Pause').textContent=paused?'Resume':'Pause';el('#state').textContent=paused?'Paused':'Running'}
controls(store,{Pause:toggle,Reset:()=>{clear();sim=new Simulation(p)},'Clear trails':clear})
store.subscribe(()=>sim.resize())
window.onkeydown=e=>{
if(e.code==='Space'&&document.activeElement===document.body){e.preventDefault();toggle()}
if(e.key==='F11'||(e.key==='f'&&document.activeElement===document.body)){e.preventDefault();if(document.fullscreenElement)document.exitFullscreen();else el('#stage').requestFullscreen()}
}
let last=performance.now(),stamp=last,frames=0
function frame(now:number){
requestAnimationFrame(frame)
if(p.fps!=='Display'&&now-last<1000/+p.fps-1)return
const dt=(now-last)/1000;last=now
if(!paused&&dt<.5)sim.advance(dt)
draw()
el('#population').textContent=p.count+(p.count===1?' particle':' particles')
frames++
if(now-stamp>=500){el('#fps').textContent=Math.round(frames*1000/(now-stamp))+' FPS';frames=0;stamp=now}
}
requestAnimationFrame(frame)
