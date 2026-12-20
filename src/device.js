// Read the renderer WebGL actually selected. Masked strings and software
// rasterisers must stay in the unknown/software tiers rather than guessing.
export function gpuName(gl){
  if(!gl)return ''
  try{
    const ext=gl.getExtension?.('WEBGL_debug_renderer_info')
    const name=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
    return typeof name==='string'?name:''
  }catch{return ''}
}
const software=/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic|mesa offscreen/i
const strong=/apple m\d|intel.*\barc\b|nvidia.*\b(rtx|gtx\s*(?:16|[2-4]\d{2}))|amd.*\brx\s*[5-9]\d{2,3}\b|radeon pro/i
const weak=/intel.*(iris|uhd|hd graphics|gma)|amd.*(radeon.*graphics|\bvega\b|\br\d\b)|adreno|\bmali\b|powervr|nvidia.*(\bmx\b|\bgt\s)/i
export function gpuTier(name=''){
  const value=String(name)
  if(software.test(value))return 'software'
  if(strong.test(value))return 'strong'
  if(weak.test(value))return 'weak'
  return 'unknown'
}
export function detectGpu(gl){
  const renderer=gpuName(gl)
  const tier=gpuTier(renderer)
  return {renderer,tier,weak:tier==='weak'||tier==='software'}
}
