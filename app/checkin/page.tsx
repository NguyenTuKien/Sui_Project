'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Transaction } from '@mysten/sui/transactions'
import { Loader2, CheckCircle, XCircle, Wallet } from 'lucide-react'
import { getPackageId } from '@/lib/sui'
import WalletButton from '@/components/WalletButton'
import { useWallet } from '@/lib/useWallet'

function CheckInContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { signAndExecuteTransactionBlock, currentAccount } = useWallet()
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'need_wallet'>('loading')
  const [message, setMessage] = useState('')
  const eventId = searchParams.get('eventId')

  useEffect(() => {
    if (!eventId) {
      setStatus('error')
      setMessage('❌ Không tìm thấy Event ID')
      return
    }

    if (!currentAccount) {
      setStatus('need_wallet')
      setMessage('🔗 Vui lòng kết nối ví Sui để check-in')
      return
    }

    // Auto check-in
    handleAutoCheckIn()
  }, [eventId, currentAccount])

  const handleAutoCheckIn = async () => {
    if (!eventId || !currentAccount) return

    setStatus('loading')
    setMessage('⏳ Đang check-in...')

    try {
      const tx = new Transaction()

      tx.moveCall({
        target: `${getPackageId()}::event_checkin::check_in`,
        arguments: [
          tx.object(eventId),
          tx.object('0x6'),
        ],
      })

      console.log('🔄 Auto check-in for event:', eventId)

      const result = await signAndExecuteTransactionBlock({
        transactionBlock: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      console.log('✅ Check-in result:', result)

      setStatus('success')
      setMessage('✅ Check-in thành công! NFT đã được mint vào ví của bạn.')

      // Redirect về home sau 3 giây
      setTimeout(() => {
        router.push('/')
      }, 3000)
    } catch (error: any) {
      console.error('Error auto check-in:', error)
      setStatus('error')
      setMessage(`❌ Lỗi: ${error.message || 'Không thể check-in'}`)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
          <div className="text-center">
            {status === 'loading' && (
              <>
                <Loader2 className="w-16 h-16 mx-auto text-blue-600 animate-spin mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Check-in...</h2>
              </>
            )}

            {status === 'success' && (
              <>
                <CheckCircle className="w-16 h-16 mx-auto text-green-600 mb-4" />
                <h2 className="text-2xl font-bold text-green-600 mb-2">Thành công!</h2>
              </>
            )}

            {status === 'error' && (
              <>
                <XCircle className="w-16 h-16 mx-auto text-red-600 mb-4" />
                <h2 className="text-2xl font-bold text-red-600 mb-2">Lỗi</h2>
              </>
            )}

            {status === 'need_wallet' && (
              <>
                <Wallet className="w-16 h-16 mx-auto text-yellow-600 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Cần kết nối ví</h2>
              </>
            )}

            <p className="text-gray-700 mb-6">{message}</p>

            {status === 'need_wallet' && (
              <div className="space-y-4">
                <WalletButton />
                <button
                  onClick={() => router.push('/')}
                  className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Quay lại
                </button>
              </div>
            )}

            {status === 'error' && (
              <button
                onClick={() => router.push('/')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Quay về trang chủ
              </button>
            )}

            {status === 'success' && (
              <p className="text-sm text-gray-600">
                Đang chuyển về trang chủ...
              </p>
            )}
          </div>

          {eventId && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center break-all">
                Event ID: {eventId}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default function CheckInPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
            <div className="text-center">
              <Loader2 className="w-16 h-16 mx-auto text-blue-600 animate-spin mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Đang tải...</h2>
            </div>
          </div>
        </div>
      </main>
    }>
      <CheckInContent />
    </Suspense>
  )
}
