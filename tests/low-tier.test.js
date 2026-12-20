import test from 'node:test'
import assert from 'node:assert/strict'
import {profiles,pixelBudget,effectPlan} from '../src/fidelity.js'
import {resolutionPlan,nextScale} from '../src/driving-resolution.js'

test('Weak-GPU mode uses a smaller automatic pixel budget and lighter effects',()=>{
  const normal=resolutionPlan(profiles[1],1920,1080,1)
  const low=resolutionPlan(profiles[1],1920,1080,1,60,true)
  assert.ok(low.floor<normal.floor)
  assert.ok(low.initial<normal.initial)
  assert.ok(low.maxScale<normal.maxScale)
  assert.equal(low.low,true)
  assert.equal(normal.low,false)
  const drive=pixelBudget(1,.74,false,true,true)
  assert.ok(drive.scale<=.62)
  assert.ok(drive.mirrorScale<=.25)
  const effects=effectPlan(profiles[1],.6,true,0,true)
  const normalEffects=effectPlan(profiles[1],.6,true)
  assert.ok(effects.atlas<=1024)
  assert.ok(effects.paint<=96)
  assert.ok(effects.detail<normalEffects.detail)
  assert.equal(effectPlan(profiles[1],.6,true,0,false).atlas,normalEffects.atlas)
})

test('Low-tier scaling reacts more strongly to GPU timer samples',()=>{
  const normal=resolutionPlan(profiles[1],1920,1080,1)
  const low=resolutionPlan(profiles[1],1920,1080,1,60,true)
  const slow={seconds:1,lag:20,steady:30,fast:0}
  const normalNext=nextScale(.6,normal,slow,60,24)
  const lowNext=nextScale(.6,low,slow,60,24)
  assert.ok(lowNext<normalNext)
  assert.ok(nextScale(normal.initial,low,slow,60,24)>=low.floor)
})
