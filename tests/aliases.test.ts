import { expect, expectTypeOf, it } from 'vitest'

import * as primitives        from '../src/index'
import type { AddressString, Amount, EpochNo, Hash32, TxHash, UTxOHash } from '../src/index'

it('exports types without adding runtime values', () => {

  expect(Object.keys(primitives)).toEqual([])
  expectTypeOf<AddressString>().toEqualTypeOf<string>()
  expectTypeOf<Amount>().toEqualTypeOf<string>()
  expectTypeOf<EpochNo>().toEqualTypeOf<number>()
  expectTypeOf<TxHash>().toEqualTypeOf<Hash32>()
})

it('requires a numeric output index after the hash separator', () => {

  expectTypeOf<'abc#2'>().toExtend<UTxOHash>()
  expectTypeOf<'abc'>().not.toExtend<UTxOHash>()
  expectTypeOf<'abc#x'>().not.toExtend<UTxOHash>()
})
