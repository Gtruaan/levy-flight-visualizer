#version 300 es
precision highp float;
uniform sampler2D image;
uniform float stepX,stepY,threshold;
in vec2 uv;
out vec4 color;
void main(){
vec3 sum=vec3(0.);
float total=0.;
for(int i=-8;i<=8;i++){
float t=float(i)/8.;
vec3 c=texture(image,uv+t*vec2(stepX,stepY)).rgb;
float b=max(max(c.r,c.g),c.b);
float w=exp(-3.*t*t);
sum+=c*w*max(0.,1.-threshold/max(.0001,b));total+=w;
}
color=vec4(sum/total,1.);
}
