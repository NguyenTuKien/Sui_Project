"use client"

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import CheckInContent from './CheckInContent'

function CheckInQueryWrapper() {
  const searchParams = useSearchParams()
  const eventId = searchParams.get('eventId')
  return <CheckInContent eventId={eventId} />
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
      <CheckInQueryWrapper />
    </Suspense>
  )
}
