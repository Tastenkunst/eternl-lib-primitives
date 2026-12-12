# @eternl/primitives

TypeScript names for common addresses, assets, chain positions, hexadecimal data,
governance identifiers and transactions. The library has no runtime dependencies.

```ts
import type { AddressString, Amount } from '@eternl/primitives'
import type { UTxOHash } from '@eternl/primitives/tx'

const output: UTxOHash = 'abc#0'
```

All 28 types are available at the root and grouped under `/address`, `/asset`,
`/chain`, `/crypto`, `/governance` and `/tx`. Use type-only imports. The aliases
do not validate addresses, hash lengths or other data at runtime. The output
reference type checks the separator and numeric suffix in string literals.

## Development

Use Node.js 24 and the pnpm version pinned in package.json.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm test
pnpm llms:check
pnpm test:package
```

The package test checks imports from the packed archive in an isolated directory.
Source in this repository is licensed under [Apache-2.0](LICENSE).
Previously distributed versions retain their original terms.
