import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'

export function useWallet() {
  const currentAccount = useCurrentAccount()
  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction()

  // Wrapper để tương thích với code cũ
  const signAndExecuteTransactionBlock = async (params: any) => {
    return await signAndExecuteTransaction({
      transaction: params.transactionBlock || params.transaction,
      ...(params.options && { options: params.options }),
    })
  }

  return {
    currentAccount,
    signAndExecuteTransactionBlock,
  }
}
