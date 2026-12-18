import test from 'node:test'
import assert from 'node:assert/strict'
import { nodes, provinceAt } from '../src/map/world.js'

test('every domestic dojo lands in the right area, even after offsets for labels', () => {
  const areas = ['四川省','云南省','北京市','广东省','海南省','浙江省','湖北省','黑龙江省','重庆市','','西藏自治区','']
  assert.deepEqual(nodes.map(point=>provinceAt(...point)),areas)
})

test('all 34 regions are reachable on the pixel map, including small coastal regions', () => {
  const visited = new Set()
  for (let y=0;y<288;y++) for (let x=0;x<512;x++) {
    const name = provinceAt(x,y)
    if (name) visited.add(name)
  }
  assert.equal(visited.size,34)
  assert.ok(visited.has('澳门特别行政区'))
})
