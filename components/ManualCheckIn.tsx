'use client'

import { useState } from 'react'
import { Transaction } from '@mysten/sui/transactions'
import { X, Hash, Loader2, Check } from 'lucide-react'
import { getPackageId } from '@/lib/sui'
import { useWallet } from '@/lib/useWallet'

interface ManualCheckInProps {
  onClose: () => void
  onCheckInSuccess?: () => void
}

export default function ManualCheckIn({ onClose, onCheckInSuccess }: ManualCheckInProps) {
  const { signAndExecuteTransactionBlock, currentAccount } = useWallet()
  const [loading, setLoading] = useState(false)
  const [eventId, setEventId] = useState('')

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentAccount || !eventId.trim()) return

    setLoading(true)
    try {
      const tx = new Transaction()
      
      tx.moveCall({
        target: `${getPackageId()}::event_checkin::check_in`,
        arguments: [
          tx.object(eventId.trim()),
          tx.object('0x6'),
        ],
      })

      console.log('🔄 Sending check-in transaction for event:', eventId.trim())

      const result = await signAndExecuteTransactionBlock({
        transactionBlock: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      console.log('✅ Check-in transaction result:', result)

      alert('✅ Check-in thành công! NFT đã được mint vào ví của bạn.')
      if (onCheckInSuccess) {
        onCheckInSuccess()
      } else {
        onClose()
      }
    } catch (error: any) {
      console.error('Error checking in:', error)
      alert(`❌ Lỗi: ${error.message || 'Không thể check-in'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-2xl font-bold text-gray-900">Check-in Thủ Công</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleCheckIn} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Event Object ID
            </label>
            <input
              type="text"
              required
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              placeholder="0x..."
            />
            <p className="text-xs text-gray-500 mt-1">
              Copy Event Object ID từ danh sách sự kiện
            </p>
          </div>

          {!currentAccount && (
            <p className="text-sm text-red-600">
              Vui lòng kết nối ví trước
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading || !currentAccount}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                'Đang xử lý...'
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Check-in
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
