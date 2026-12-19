export function program(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
) {
  const handle = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader)!);
    gl.attachShader(handle, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(handle);
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(handle)!);
  const uniforms = new Map<string, WebGLUniformLocation>();
  function loc(name: string) {
    if (!uniforms.has(name))
      uniforms.set(name, gl.getUniformLocation(handle, name)!);
    return uniforms.get(name)!;
  }
  return {
    use(values: Record<string, number>) {
      gl.useProgram(handle);
      for (const key in values) gl.uniform1f(loc(key), values[key]);
    },
    texture(name: string, unit: number, tex: WebGLTexture) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc(name), unit);
    },
  };
}
export function texture(gl: WebGL2RenderingContext) {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return tex;
}
export function target(gl: WebGL2RenderingContext) {
  const tex = texture(gl),
    fb = gl.createFramebuffer();
  let size = 0;
  return {
    tex,
    bind(n: number) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, n, n);
      if (size !== n) {
        size = n;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA16F,
          n,
          n,
          0,
          gl.RGBA,
          gl.HALF_FLOAT,
          null,
        );
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          tex,
          0,
        );
        if (
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
        )
          throw Error("Half float rendering unavailable");
      }
    },
  };
}
