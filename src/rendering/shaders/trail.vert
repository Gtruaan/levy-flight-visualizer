#version 300 es
layout(location=0) in vec3 first;
layout(location=1) in vec3 last;
uniform float resolution,ratio,width,rotation,zoom,warp,clock,spread;
out float age;
out vec2 local;
flat out float len;
vec2 transformPoint(vec3 p){
float a=p.z*rotation;
vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy*exp(clamp(zoom*p.z,-12.,5.));
q+=warp*(1.-exp(-p.z))*sin(q.yx*.012+vec2(clock,-clock*.78));
return q*resolution/1000.;
}
void main(){
vec2 a=transformPoint(first),b=transformPoint(last);
len=length(b-a);
vec2 dir=len>0.0001?(b-a)/len:vec2(1,0);
float end=float(gl_VertexID/2);
age=mix(first.z,last.z,end);
float radius=min(1.5,sqrt(width*width*.25+2.*spread*last.z))*ratio+1.;
local=vec2(end*len,(float(gl_VertexID%2)*2.-1.)*radius);
vec2 pos=mix(a,b,end)+vec2(-dir.y,dir.x)*local.y;
gl_Position=vec4(pos*2./resolution,0,1);
}
