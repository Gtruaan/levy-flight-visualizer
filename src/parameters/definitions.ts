import {palettes} from '../rendering/colormaps'
const number=(group:string,label:string,value:number,min:number,max:number,step:number,tip:string,log=false)=>({group,label,value,min,max,step,tip,log})
const toggle=(group:string,label:string,value:boolean,tip:string)=>({group,label,value,tip})
const list=(group:string,label:string,value:string,options:string[],tip:string)=>({group,label,value,options,tip})
export const definitions={
mu:number('Flight length','Lévy exponent',1.6,0,4,.01,'Higher values make long flights less frequent.'),
min:number('Flight length','Minimum length',3,1,1414,1,'Shortest possible flight in grid units.'),
max:number('Flight length','Maximum length',350,1,1414,1,'Longest possible flight in grid units.'),
momentum:number('Direction','Momentum',3,-10,10,.01,'Positive continues forward. Negative favors reversal.'),
centering:number('Direction','Centering',2,-10,10,.01,'Positive attracts inward. Negative pushes outward.'),
curl:number('Direction','Curl',4,-10,10,.01,'Positive favors counterclockwise orbits. Negative favors clockwise.'),
centerPower:number('Distance dependence','Centering exponent',1,0,4,.01,'Higher values weaken centering near the origin. Zero gives constant strength.'),
curlPower:number('Distance dependence','Curl exponent',0,0,4,.01,'Higher values weaken curl near the origin. Zero gives constant strength.'),
speed:number('Movement','Speed',200,0,2000,1,'Distance traveled per second in grid units.'),
count:number('Movement','Particles',10,1,100,1,'Adds or removes particles without resetting the others.'),
fps:list('Movement','Frame limit','60',['30','60','120','Display'],'Limits drawing frequency without changing travel speed.'),
half:number('Trails','Half-life',3,.05,30,.01,'Seconds for trail brightness to halve.',true),
colorTime:number('Trails','Color time',1.5,.05,30,.01,'Seconds to reach 63% of the color gradient.',true),
width:number('Trails','Width',1.5,.25,12,.05,'Trail width in screen pixels.'),
intensity:number('Trails','Intensity',1,0,5,.01,'Light emitted by a single trail.'),
add:toggle('Trails','Additive blending',true,'Sum overlapping light instead of keeping peak channels.'),
density:number('Trails','Density response',1,0,2,.01,'Below one softens overlaps. Above one brightens them.'),
palette:list('Color','Colormap','Plasma',Object.keys(palettes),'Colors from oldest to newest.'),
reverse:toggle('Color','Reverse',false,'Swap new and old colors.'),
phase:number('Color','Palette phase',0,0,1,.001,'Shift the gradient along the trail.'),
cycle:number('Color','Cycle speed',0,-1,1,.001,'Palette cycles per second.'),
exposure:number('Light','Exposure',1,.01,10,.01,'Brightness of the combined image.',true),
bloom:toggle('Light','Bloom',true,'Spread highlights into surrounding pixels.'),
strength:number('Light','Bloom intensity',.8,0,5,.01,'Amount of glow mixed into the image.'),
radius:number('Light','Bloom radius',12,1,64,1,'Glow reach in screen pixels.'),
threshold:number('Light','Bloom threshold',.6,0,3,.01,'Minimum brightness that produces glow.'),
dots:list('Particles','Display','White',['White','Identity','Hidden'],'Draw white dots, stable identity colors or trails alone.'),
size:number('Particles','Size',2,1,8,.25,'Particle diameter in screen pixels.'),
rotate:toggle('Transformations','Rotation',false,'Rotate old trails around the center.'),
rotation:number('Transformations','Rotation rate',.2,-2,2,.01,'Radians per second of trail age.'),
zooming:toggle('Transformations','Zoom',false,'Expand or contract older trails.'),
zoom:number('Transformations','Zoom rate',.06,-.5,.5,.001,'Exponential scale per second of age.'),
warping:toggle('Transformations','Distortion',false,'Bend old trails with a wave field.'),
warp:number('Transformations','Displacement',25,0,150,1,'Maximum displacement per axis in grid units.'),
spreading:toggle('Transformations','Diffusion',false,'Widen older trails while conserving light.'),
diffusion:number('Transformations','Spread',2,0,30,.1,'Rate of spreading in square pixels per second.')
}
export type Id=keyof typeof definitions
export type Parameters={[K in Id]:typeof definitions[K]['value']}
export const ids=Object.keys(definitions) as Id[]
export const defaults=Object.fromEntries(ids.map(k=>[k,definitions[k].value])) as Parameters
