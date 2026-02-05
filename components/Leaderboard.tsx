'use client'

import { useState, useEffect } from 'react'
import { Trophy, Medal, Award, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { getSuiClient } from '@/lib/sui'

interface LeaderboardEntry {
  participant: string
  checkInTime: number
  position: number
}

interface LeaderboardProps {
  eventId: string
}

export default function Leaderboard({ eventId }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLeaderboard()
    const interval = setInterval(fetchLeaderboard, 3000) // Refresh every 3 seconds
    return () => clearInterval(interval)
  }, [eventId])

  const fetchLeaderboard = async () => {
    if (!eventId) {
      setLoading(false)
      return
    }

    try {
      const client = getSuiClient()
      
      // Fetch Event object
      const eventObject = await client.getObject({
        id: eventId,
        options: { showContent: true },
      })

      if (!eventObject.data?.content || !('fields' in eventObject.data.content)) {
        console.error('Event not found or invalid')
        setEntries([])
        setLoading(false)
        return
      }

      const fields = eventObject.data.content.fields as any
      const checkIns = fields.check_ins || []
      const checkInTimes = fields.check_in_times || []

      // Build leaderboard from check-ins
      const leaderboardData: LeaderboardEntry[] = []
      for (let i = 0; i < checkIns.length; i++) {
        leaderboardData.push({
          participant: checkIns[i],
          checkInTime: parseInt(checkInTimes[i]),
          position: i + 1,
        })
      }

      console.log('Leaderboard for event', eventId, ':', leaderboardData)
      setEntries(leaderboardData)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      setEntries([])
      setLoading(false)
    }
  }

  const getPositionIcon = (position: number) => {
    if (position === 1) return <Trophy className="w-5 h-5 text-yellow-500" />
    if (position === 2) return <Medal className="w-5 h-5 text-gray-400" />
    if (position === 3) return <Award className="w-5 h-5 text-orange-500" />
    return <span className="text-gray-500 font-semibold">#{position}</span>
  }

  const getPositionBg = (position: number) => {
    if (position === 1) return 'bg-yellow-50 border-yellow-200'
    if (position === 2) return 'bg-gray-50 border-gray-200'
    if (position === 3) return 'bg-orange-50 border-orange-200'
    return 'bg-white border-gray-200'
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-gray-900">Leaderboard</h2>
        </div>
        <p className="text-sm text-gray-600 mt-1">Top người check-in sớm nhất</p>
      </div>
      <div className="p-6">
        {entries.length === 0 ? (
          <div className="text-center py-8">
            <Trophy className="w-12 h-12 mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600 text-sm">Chưa có người check-in</p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={entry.participant}
                className={`border rounded-lg p-4 ${getPositionBg(entry.position)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getPositionIcon(entry.position)}
                    <div>
                      <p className="font-semibold text-gray-900">
                        {entry.participant.slice(0, 6)}...{entry.participant.slice(-4)}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {format(new Date(entry.checkInTime), 'HH:mm:ss')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
