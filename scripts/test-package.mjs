import assert                 from 'node:assert/strict'
import { execFileSync }        from 'node:child_process'
import { access, mkdtemp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import os                     from 'node:os'
import path                   from 'node:path'

const directory               = await mkdtemp(path.join(os.tmpdir(), 'eternl-primitives-package-'))

try {

  execFileSync('pnpm', ['pack', '--pack-destination', directory], { stdio: 'pipe' })

  const archive               = (await readdir(directory)).find(file => file.endsWith('.tgz'))

  assert.ok(archive, 'pnpm pack must produce an archive')
  execFileSync('tar', ['-xzf', path.join(directory, archive), '-C', directory])
  await mkdir(path.join(directory, 'node_modules/@eternl'), { recursive: true })
  const packageDir            = path.join(directory, 'node_modules/@eternl/primitives')
  await rename(path.join(directory, 'package'), packageDir)
  const manifest              = JSON.parse(await readFile(path.join(packageDir, 'package.json'), 'utf8'))
  const index                 = await readFile(path.join(packageDir, 'llms.txt'), 'utf8')

  for (const [, link] of index.matchAll(/\]\((\.\/[^)#]+)(?:#[^)]*)?\)/g)) {

    await access(path.join(packageDir, link))
  }

  assert.deepEqual(await readFile(path.join(packageDir, 'CHANGELOG.md')), await readFile('CHANGELOG.md'))
  assert.equal(manifest.license, 'Apache-2.0')
  assert.equal(manifest.name, '@eternl/primitives')

  for (const file of ['LICENSE', 'NOTICE', 'llms.txt', 'dist/index.d.mts', 'dist/index.d.cts']) {

    assert.ok((await readFile(path.join(packageDir, file))).length, `Missing archive file: ${file}`)
  }

  assert.equal(manifest.publishConfig.access, 'public')

  const groups                = {
    address:                  ['Base58', 'Bech32', 'AddressBech32', 'AddressBase58', 'AddressString', 'EvmAddress'],
    asset:                    ['PolicyId', 'AssetName', 'FormattedAssetName', 'Amount', 'Fingerprint'],
    chain:                    ['SlotNo', 'EpochNo', 'BlockNo', 'BlockHash'],
    crypto:                   ['HexString', 'Hash28', 'Hash32', 'CredHex', 'Ed25519KeyHash'],
    governance:               ['GovActionId', 'DRepId'],
    tx:                       ['Int', 'TxIndex', 'TxHash', 'UTxOHash', 'CborHex', 'TransactionCBOR'],
  }
  const fixture               = []

  for (const [group, names] of Object.entries(groups)) {

    fixture.push(`import type { ${names.join(', ')} } from '@eternl/primitives/${group}'`)
    fixture.push(...names.map(name =>
      `declare const check${name}: (value: ${name}) => import('@eternl/primitives').${name}`
    ))
  }

  fixture.push("const valid: UTxOHash = 'abc#1'", '// @ts-expect-error missing index', "const invalid: UTxOHash = 'abc'")
  await writeFile(path.join(directory, 'consumer.mts'), fixture.join('\n'))

  for (const subpath of ['', ...Object.keys(groups).map(key => '/' + key)]) {

    const name                = manifest.name + subpath
    const assertion           = "if (Object.keys(api).length) throw Error('Expected type-only entry')"
    execFileSync(process.execPath, ['--input-type=module', '-e', `import * as api from '${name}'; ${assertion}`], { cwd: directory })
    execFileSync(process.execPath, ['-e', `const api = require('${name}'); ${assertion}`], { cwd: directory })
  }

  execFileSync('tsc', ['--ignoreConfig', '--noEmit', '--strict', '--module', 'NodeNext', '--target', 'ES2022', 'consumer.mts'],
    { cwd: directory, stdio: 'inherit' })
  console.log('Packed ESM, CommonJS, TypeScript and notice checks passed.')
}

finally {

  await rm(directory, { recursive: true, force: true })
}
