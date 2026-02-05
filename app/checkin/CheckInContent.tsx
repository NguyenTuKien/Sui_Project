'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, Check, QrCode, ExternalLink } from 'lucide-react'

interface CheckInContentProps {
  eventId: string | null
}

export default function CheckInContent({ eventId }: CheckInContentProps) {
  const router = useRouter()
  const [copied, setCopied] = useState(false)

  const autoCheckInLink = eventId ? `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auto-checkin/${eventId}` : ''

  const handleCopy = () => {
    if (autoCheckInLink) {
      navigator.clipboard.writeText(autoCheckInLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
          <div className="text-center mb-6">
            <QrCode className="w-16 h-16 mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Link Check-in</h2>
            <p className="text-gray-600">Copy link này để chia sẻ</p>
          </div>

          {eventId ? (
            <>
              <div className="bg-green-50 rounded-lg p-4 mb-4 border border-green-200">
                <p className="text-xs text-green-700 mb-2 font-semibold">🚀 Link Auto Check-in:</p>
                <code className="block text-sm bg-white px-3 py-3 rounded break-all font-mono border border-green-300 text-gray-800">
                  {autoCheckInLink}
                </code>
              </div>

              <button
                onClick={handleCopy}
                className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5" />
                    Đã copy link!
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    Copy Link Auto Check-in
                  </>
                )}
              </button>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-800">
                  <p className="font-semibold mb-2">📝 Hướng dẫn:</p>
                  <ol className="space-y-1 list-decimal list-inside text-xs">
                    <li>Copy link auto check-in ở trên</li>
                    <li>Chia sẻ link cho người tham gia</li>
                    <li>Người dùng vào link sẽ tự động check-in khi kết nối ví</li>
                  </ol>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="text-gray-600 mb-4">❌ Không tìm thấy Event ID</p>
              <button
                onClick={() => router.push('/')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Quay về trang chủ
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
