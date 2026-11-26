import type { AppContract } from './app-contract.js'
import { appContractV1 } from './contracts/v1.js'

const APP_CONTRACTS: Record<number, AppContract> = {
  [appContractV1.id]: appContractV1,
}

export const LATEST_APP_CONTRACT: AppContract = Object.values(
  APP_CONTRACTS
).reduce((latest, contract) => (contract.id > latest.id ? contract : latest))

export const getAppContractById = (id: number): AppContract => {
  const contract = APP_CONTRACTS[id]

  if (!contract) {
    throw new Error(`Unsupported app contract ${id}`)
  }

  return contract
}
