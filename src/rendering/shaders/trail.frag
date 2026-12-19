#version 300 es
precision highp float;
in float age;
in vec2 local;
flat in float len;
uniform sampler2D palette;
uniform float halfLife,colorTime,phase,intensity,width,ratio,spread;
out vec4 color;
void main(){
float w=min(1.5,sqrt(width*width*.25+2.*spread*age));
float coverage=clamp(w*ratio+.5-abs(local.y),0.,1.);
float fade=exp2(-age/halfLife)*coverage*width/(2.*w);
float z=exp(-age/colorTime);
z+=phase;
vec3 rgb=texture(palette,vec2(z,.5)).rgb;
color=vec4(rgb*fade*intensity,fade);
}
