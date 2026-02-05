'use client'

import { useState, useEffect, useRef } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { Transaction } from '@mysten/sui/transactions'
import { X, Camera, QrCode, Loader2 } from 'lucide-react'
import { getPackageId } from '@/lib/sui'
import { useWallet } from '@/lib/useWallet'

interface CheckInModalProps {
  onClose: () => void
  onCheckInSuccess?: () => void
}

export default function CheckInModal({ onClose, onCheckInSuccess }: CheckInModalProps) {
  const { signAndExecuteTransactionBlock, currentAccount } = useWallet()
  const [scanning, setScanning] = useState(false)
  const [loading, setLoading] = useState(false)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const scannerElementId = 'qr-reader'

  const handleCheckIn = async (eventObjectId: string) => {
    if (!currentAccount) {
      alert('Vui lòng kết nối ví trước')
      return
    }

    setLoading(true)
    try {
      const tx = new Transaction()

      tx.moveCall({
        target: `${getPackageId()}::event_checkin::check_in`,
        arguments: [
          tx.object(eventObjectId),
          tx.object('0x6'),
        ],
      })

      const result = await signAndExecuteTransactionBlock({
        transactionBlock: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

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

  const startScanning = async () => {
    try {
      const html5QrCode = new Html5Qrcode(scannerElementId)
      scannerRef.current = html5QrCode

      // Thử với camera sau trước
      const config = { 
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      }

      try {
        // Thử camera sau (mobile)
        await html5QrCode.start(
          { facingMode: 'environment' },
          config,
          (decodedText) => {
            stopScanning()
            handleCheckIn(decodedText)
          },
          (errorMessage) => {
            // Ignore scanning errors
          }
        )
      } catch (err) {
        // Nếu không có camera sau, thử camera trước
        await html5QrCode.start(
          { facingMode: 'user' },
          config,
          (decodedText) => {
            stopScanning()
            handleCheckIn(decodedText)
          },
          (errorMessage) => {
            // Ignore scanning errors
          }
        )
      }
      
      setScanning(true)
    } catch (error: any) {
      console.error('Error starting scanner:', error)
      
      // Thông báo chi tiết hơn
      let errorMsg = 'Không thể khởi động camera. '
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMsg += 'Vui lòng cho phép quyền truy cập camera trong browser.'
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMsg += 'Không tìm thấy camera trên thiết bị.'
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMsg += 'Camera đang được sử dụng bởi ứng dụng khác.'
      } else {
        errorMsg += 'Lỗi: ' + (error.message || 'Unknown error')
      }
      
      alert(errorMsg)
    }
  }

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        scannerRef.current.clear()
        scannerRef.current = null
      } catch (error) {
        console.error('Error stopping scanner:', error)
      }
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        stopScanning()
      }
    }
  }, [])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Check-in bằng QR Code</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <Loader2 className="w-16 h-16 mx-auto text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600">Đang xử lý check-in...</p>
            </div>
          ) : !scanning ? (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <QrCode className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 mb-4">
                  Nhấn nút bên dưới để bắt đầu quét QR code
                </p>
                <button
                  onClick={startScanning}
                  disabled={!currentAccount}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Camera className="w-5 h-5" />
                  Bắt Đầu Quét
                </button>
                {!currentAccount && (
                  <p className="text-sm text-red-600 mt-2">
                    Vui lòng kết nối ví trước
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-lg overflow-hidden bg-black">
                <div id={scannerElementId} className="w-full"></div>
              </div>
              <button
                onClick={stopScanning}
                className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Dừng Quét
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
