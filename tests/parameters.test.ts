import {test,expect} from 'vitest'
import {Store} from '../src/parameters/store'
test('normalized values, bounds and atomic validation',()=>{
const s=new Store()
s.setNormalized('curl',.5);expect(s.get('curl')).toBe(0)
s.setNormalized('half',1);expect(s.get('half')).toBe(30)
s.set('count',400);expect(s.get('count')).toBe(100)
expect(()=>s.update({count:5,speed:NaN})).toThrow()
expect(s.get('count')).toBe(100)
s.set('min',500);expect(s.current.min).toBe(s.current.max)
})
