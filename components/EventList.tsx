'use client'

import { useState, useEffect } from 'react'
import { Calendar, Users, Clock, QrCode, Trophy, Copy, Check } from 'lucide-react'
import { format } from 'date-fns'
import QRCode from 'qrcode.react'
import { getSuiClient } from '@/lib/sui'

interface Event {
  id: string
  eventId: string
  name: string
  description: string
  organizer: string
  startTime: number
  endTime: number
  currentParticipants: number
  maxParticipants: number
}

interface EventListProps {
  onEventSelect: (eventId: string) => void
  selectedEventId: string | null
}

export default function EventList({ onEventSelect, selectedEventId }: EventListProps) {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [showQR, setShowQR] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    console.log('[EventList] Mounting, starting auto-refresh')
    fetchEvents()
    const interval = setInterval(() => {
      console.log('[EventList] Auto-refreshing events...')
      fetchEvents()
    }, 3000) // Refresh every 3 seconds
    return () => {
      console.log('[EventList] Unmounting, stopping auto-refresh')
      clearInterval(interval)
    }
  }, [])

  const fetchEvents = async () => {
    try {
      const client = getSuiClient()
      const packageId = process.env.NEXT_PUBLIC_PACKAGE_ID
      
      if (!packageId) {
        console.error('PACKAGE_ID not set')
        setLoading(false)
        return
      }

      // Query EventCreated events from transactions
      const eventType = `${packageId}::event_checkin::EventCreated`
      
      const eventsResponse = await client.queryEvents({
        query: { MoveEventType: eventType },
        limit: 50,
        order: 'descending',
      })

      console.log('Events response:', eventsResponse)

      // For each EventCreated event, fetch the actual Event object
      const fetchedEvents: Event[] = []
      
      for (const event of eventsResponse.data) {
        try {
          const eventData = event.parsedJson as any
          const eventObjectId = eventData.event_object_id
          
          if (eventObjectId) {
            const eventObject = await client.getObject({
              id: eventObjectId,
              options: { showContent: true },
            })

            if (eventObject.data?.content && 'fields' in eventObject.data.content) {
              const fields = eventObject.data.content.fields as any
              fetchedEvents.push({
                id: eventObjectId,
                eventId: fields.event_id || '',
                name: fields.name || '',
                description: fields.description || '',
                organizer: fields.organizer || '',
                startTime: parseInt(fields.start_time) || 0,
                endTime: parseInt(fields.end_time) || 0,
                currentParticipants: parseInt(fields.current_participants) || 0,
                maxParticipants: parseInt(fields.max_participants) || 0,
              })
            }
          }
        } catch (err) {
          console.error('Error fetching event object:', err)
        }
      }

      console.log('✅ Fetched', fetchedEvents.length, 'events:', fetchedEvents)
      setEvents(fetchedEvents)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching events:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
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
        <h2 className="text-2xl font-bold text-gray-900">Danh Sách Sự Kiện</h2>
      </div>
      <div className="p-6">
        {events.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 mb-2">Chưa có sự kiện nào</p>
            <p className="text-sm text-gray-500">Tạo sự kiện đầu tiên của bạn!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event.id}
                className={`border rounded-lg p-6 hover:shadow-md transition-all cursor-pointer ${
                  selectedEventId === event.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200'
                }`}
                onClick={() => onEventSelect(event.id)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {event.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">{event.description}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowQR(showQR === event.id ? null : event.id)
                    }}
                    className="ml-4 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <QrCode className="w-5 h-5" />
                  </button>
                </div>

                {showQR === event.id && (
                  <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-center mb-3">
                      <QRCode 
                        value={`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkin/${event.id}`}
                        size={200} 
                      />
                    </div>
                    <p className="text-center text-sm text-gray-600 mb-3">
                      Quét để check-in tự động
                    </p>
                    
                    {/* Event ID với nút copy */}
                    {/* <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <p className="text-xs text-gray-500 mb-1">Event Object ID:</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 text-xs bg-gray-100 px-2 py-1 rounded break-all font-mono">
                          {event.id}
                        </code>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            navigator.clipboard.writeText(event.id)
                            setCopied(event.id)
                            setTimeout(() => setCopied(null), 2000)
                          }}
                          className="flex-shrink-0 p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          title="Copy Event ID"
                        >
                          {copied === event.id ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div> */}

                    <p className="text-center text-xs text-gray-400 mt-2">
                      Hoặc copy link bên dưới để check-in tự động
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {format(new Date(event.startTime), 'dd/MM/yyyy HH:mm')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>
                      {format(new Date(event.endTime), 'dd/MM/yyyy HH:mm')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>
                      {event.currentParticipants} / {event.maxParticipants}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Trophy className="w-4 h-4" />
                    <span>Leaderboard</span>
                  </div>
                </div>

                {/* Event ID với nút copy */}
                <div className="mt-4 bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <p className="text-xs text-gray-500 mb-2">Link check-in tự động:</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-xs bg-white px-3 py-2 rounded break-all font-mono border border-gray-200">
                      {(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000')}/checkin/{event.id}
                    </code>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        const url = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkin/${event.id}`
                        navigator.clipboard.writeText(url)
                        setCopied(event.id)
                        setTimeout(() => setCopied(null), 2000)
                      }}
                      className="flex-shrink-0 p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      title="Copy link"
                    >
                      {copied === event.id ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{
                        width: `${(event.currentParticipants / event.maxParticipants) * 100}%`,
                      }}
                    ></div>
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
