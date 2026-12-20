import test from 'node:test'
import assert from 'node:assert/strict'
import {gpuTier,detectGpu,gpuName} from '../src/device.js'

test('GPU strings separate software, weak integrated and strong graphics',()=>{
  assert.equal(gpuTier('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'),'software')
  assert.equal(gpuTier('llvmpipe (LLVM 15.0.7, 256 bits)'),'software')
  assert.equal(gpuTier('Microsoft Basic Render Driver'),'software')
  assert.equal(gpuTier('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)'),'weak')
  assert.equal(gpuTier('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11, D3D11)'),'weak')
  assert.equal(gpuTier('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11, D3D11)'),'weak')
  assert.equal(gpuTier('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11, D3D11)'),'strong')
  assert.equal(gpuTier('ANGLE (Intel, Intel(R) Arc(TM) Graphics Direct3D11, D3D11)'),'strong')
  assert.equal(gpuTier('ANGLE (AMD, AMD Radeon RX 6800 XT Direct3D11, D3D11)'),'strong')
  assert.equal(gpuTier('Apple M2'),'strong')
  assert.equal(gpuTier('WebKit WebGL'),'unknown')
  assert.equal(gpuTier(''),'unknown')
})
test('Detection reads the unmasked renderer when available and tolerates failure',()=>{
  const gl=ext=>({getExtension:key=>key==='WEBGL_debug_renderer_info'?ext:null,
    getParameter:p=>p===ext?.UNMASKED_RENDERER_WEBGL?'NVIDIA GeForce RTX 4070':'vendor',
    RENDERER:1})
  assert.equal(gpuName(gl({UNMASKED_RENDERER_WEBGL:2})),'NVIDIA GeForce RTX 4070')
  assert.equal(detectGpu(gl({UNMASKED_RENDERER_WEBGL:2})).tier,'strong')
  assert.equal(gpuName({getExtension:()=>null,getParameter:()=> 'SwiftShader'}),'SwiftShader')
  assert.equal(gpuName({getExtension:()=>{throw Error('blocked')}}),'')
  assert.equal(gpuName(null),'')
  assert.deepEqual(detectGpu(null),{renderer:'',tier:'unknown',weak:false})
})
