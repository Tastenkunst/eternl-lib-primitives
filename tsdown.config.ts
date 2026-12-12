import { defineConfig }       from 'tsdown'

export default defineConfig({

  clean:                      true,
  dts:                        true,
  format:                     [ 'esm', 'cjs' ],
  sourcemap:                  true,
  target:                     'es2022',
  entry:                      [
    'src/index.ts',
    'src/address.ts',
    'src/asset.ts',
    'src/chain.ts',
    'src/crypto.ts',
    'src/governance.ts',
    'src/tx.ts'
  ],
  outDir:                     'dist'
})
