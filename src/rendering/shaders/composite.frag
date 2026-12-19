#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D image,glow;
uniform float exposure,density,strength;
out vec4 color;
void main(){
vec4 light=texture(image,uv);
vec3 rgb=light.rgb*pow(max(1.,light.a),density-1.);
if(strength>0.)rgb+=texture(glow,uv).rgb*strength;
color=vec4(pow(1.-exp(-rgb*exposure),vec3(1./2.2)),1.);
}
