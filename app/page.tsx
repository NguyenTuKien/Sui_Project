'use client'

import { useState } from 'react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import { Calendar, Users, Trophy, QrCode, Plus, Hash } from 'lucide-react'
import CreateEventModal from '@/components/CreateEventModal'
import EventList from '@/components/EventList'
import CheckInModal from '@/components/CheckInModal'
import ManualCheckIn from '@/components/ManualCheckIn'
import Leaderboard from '@/components/Leaderboard'
import WalletButton from '@/components/WalletButton'

export default function Home() {
  const currentAccount = useCurrentAccount()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showCheckInModal, setShowCheckInModal] = useState(false)
  const [showManualCheckIn, setShowManualCheckIn] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                🎉 Event Check-in NFT
              </h1>
              <p className="text-gray-600">
                Tạo sự kiện, check-in bằng QR code, nhận NFT chứng nhận tham gia
              </p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <WalletButton />
              {currentAccount && (
                <>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
                  >
                    <Plus className="w-5 h-5" />
                    Tạo Sự Kiện
                  </button>
                  <button
                    onClick={() => setShowManualCheckIn(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all shadow-lg hover:shadow-xl"
                  >
                    <Hash className="w-5 h-5" />
                    Check-in
                  </button>
                </>
              )}
            </div>
          </div>

          {!currentAccount && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">
                ⚠️ Vui lòng kết nối ví Sui để sử dụng ứng dụng
              </p>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Sự Kiện</p>
                <p className="text-3xl font-bold text-gray-900">Active</p>
              </div>
              <Calendar className="w-12 h-12 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Người Tham Gia</p>
                <p className="text-3xl font-bold text-gray-900">Real-time</p>
              </div>
              <Users className="w-12 h-12 text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Leaderboard</p>
                <p className="text-3xl font-bold text-gray-900">Top 10</p>
              </div>
              <Trophy className="w-12 h-12 text-yellow-500" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <EventList 
              key={refreshKey}
              onEventSelect={setSelectedEventId}
              selectedEventId={selectedEventId}
            />
          </div>
          <div className="lg:col-span-1">
            {selectedEventId && (
              <Leaderboard key={`${selectedEventId}-${refreshKey}`} eventId={selectedEventId} />
            )}
          </div>
        </div>
      </div>

      {showCreateModal && (
        <CreateEventModal
          onClose={() => setShowCreateModal(false)}
          onEventCreated={() => {
            setRefreshKey(prev => prev + 1)
            setShowCreateModal(false)
          }}
        />
      )}

      {showCheckInModal && (
        <CheckInModal
          onClose={() => setShowCheckInModal(false)}
          onCheckInSuccess={() => {
            setRefreshKey(prev => prev + 1)
            setShowCheckInModal(false)
          }}
        />
      )}

      {showManualCheckIn && (
        <ManualCheckIn
          onClose={() => setShowManualCheckIn(false)}
          onCheckInSuccess={() => {
            setRefreshKey(prev => prev + 1)
            setShowManualCheckIn(false)
          }}
        />
      )}
    </main>
  )
}
