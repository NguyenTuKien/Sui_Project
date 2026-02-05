import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client'

export const getSuiClient = () => {
  const network = process.env.NEXT_PUBLIC_NETWORK || 'testnet'
  return new SuiClient({ url: getFullnodeUrl(network as 'testnet' | 'mainnet' | 'devnet') })
}

export const getPackageId = () => {
  return process.env.NEXT_PUBLIC_PACKAGE_ID || '0x0'
}
