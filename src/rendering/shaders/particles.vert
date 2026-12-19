#version 300 es
layout(location=0) in vec3 point;
uniform float size,identity;
out vec3 tint;
void main(){
gl_Position=vec4(point.xy/500.,0.,1.);
gl_PointSize=size;
tint=identity>0.?.55+.45*cos(point.z*2.4+vec3(0.,2.,4.)):vec3(1.);
}
