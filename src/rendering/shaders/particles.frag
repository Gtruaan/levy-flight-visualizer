#version 300 es
precision highp float;
in vec3 tint;
out vec4 color;
void main(){
float d=length(gl_PointCoord-.5);
color=vec4(tint,1.-smoothstep(.5-fwidth(d),.5,d));
}
