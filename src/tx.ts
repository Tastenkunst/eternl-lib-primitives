import {
  type Hash32,
  type HexString,
}                             from './crypto'

export type Int               = number
export type TxIndex           = Int
export type TxHash            = Hash32
export type UTxOHash          = `${TxHash}#${TxIndex}`
export type CborHex           = HexString
export type TransactionCBOR   = CborHex
