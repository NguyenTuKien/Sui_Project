'use client'

import { useState } from 'react'
import { Transaction } from '@mysten/sui/transactions'
import { X, Calendar, Clock, Users, FileText } from 'lucide-react'
import { getPackageId } from '@/lib/sui'
import { useWallet } from '@/lib/useWallet'

interface CreateEventModalProps {
  onClose: () => void
  onEventCreated?: () => void
}

export default function CreateEventModal({ onClose, onEventCreated }: CreateEventModalProps) {
  const { signAndExecuteTransactionBlock, currentAccount } = useWallet()
  const [loading, setLoading] = useState(false)

  const pad2 = (n: number) => String(n).padStart(2, '0')
  const roundToNext5Minutes = (d: Date) => {
    const ms = 5 * 60 * 1000
    return new Date(Math.ceil(d.getTime() / ms) * ms)
  }
  const now = new Date()
  const startDefault = roundToNext5Minutes(now)
  const endDefault = new Date(startDefault.getTime() + 60 * 60 * 1000)

  const toYmd = (d: Date) => {
    const y = d.getFullYear()
    const m = pad2(d.getMonth() + 1)
    const day = pad2(d.getDate())
    return `${y}-${m}-${day}`
  }

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: toYmd(now), // Bắt đầu từ hiện tại
    startHour: pad2(now.getHours()),
    startMinute: pad2(now.getMinutes()),
    endDate: toYmd(endDefault),
    endHour: pad2(endDefault.getHours()),
    endMinute: pad2(endDefault.getMinutes()),
    maxParticipants: '100',
  })

  const toTimestampMs = (date: string, hour: string, minute: string) => {
    // Interpreted as local time
    const dt = new Date(`${date}T${hour}:${minute}:00`)
    return dt.getTime()
  }

  const formatPreview = (ts: number) =>
    new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ts))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentAccount) return

    setLoading(true)
    try {
      const startTimestamp = toTimestampMs(
        formData.startDate,
        formData.startHour,
        formData.startMinute,
      )
      const endTimestamp = toTimestampMs(
        formData.endDate,
        formData.endHour,
        formData.endMinute,
      )
      const maxParticipants = parseInt(formData.maxParticipants)

      // Validation
      if (startTimestamp >= endTimestamp) {
        alert('❌ Thời gian kết thúc phải SAU thời gian bắt đầu!')
        setLoading(false)
        return
      }

      if (maxParticipants <= 0) {
        alert('❌ Số người tham gia phải lớn hơn 0!')
        setLoading(false)
        return
      }

      const now = Date.now()
      if (startTimestamp > now + 5 * 60 * 1000) {
        const confirm = window.confirm(
          '⚠️ Sự kiện bắt đầu ở tương lai. Người tham gia chỉ có thể check-in sau khi sự kiện bắt đầu. Bạn có chắc muốn tiếp tục?'
        )
        if (!confirm) {
          setLoading(false)
          return
        }
      }

      console.log('Creating event:', {
        startTimestamp,
        endTimestamp,
        maxParticipants,
        diff: endTimestamp - startTimestamp,
      })

      const tx = new Transaction()

      console.log('Creating event:', {
        name: formData.name,
        description: formData.description,
        startTimestamp,
        endTimestamp,
        maxParticipants,
      })

      tx.moveCall({
        target: `${getPackageId()}::event_checkin::create_event`,
        arguments: [
          tx.pure.string(formData.name),
          tx.pure.string(formData.description),
          tx.pure.u64(startTimestamp),
          tx.pure.u64(endTimestamp),
          tx.pure.u64(maxParticipants),
        ],
      })

      await signAndExecuteTransactionBlock({
        transactionBlock: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      alert('✅ Tạo sự kiện thành công!')
      if (onEventCreated) {
        onEventCreated()
      } else {
        onClose()
      }
    } catch (error: any) {
      console.error('Error creating event:', error)
      alert(`❌ Lỗi: ${error.message || 'Không thể tạo sự kiện'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Tạo Sự Kiện Mới</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <FileText className="w-4 h-4" />
              Tên Sự Kiện
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              placeholder="Ví dụ: Sui Hackathon 2024"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <FileText className="w-4 h-4" />
              Mô Tả
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              placeholder="Mô tả chi tiết về sự kiện..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <Calendar className="w-4 h-4" />
                Thời Gian Bắt Đầu
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  min={toYmd(new Date())}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={formData.startHour}
                    onChange={(e) => setFormData({ ...formData, startHour: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    aria-label="Giờ bắt đầu (00-23)"
                  >
                    {Array.from({ length: 24 }, (_, i) => pad2(i)).map((hh) => (
                      <option key={hh} value={hh}>
                        {hh}h
                      </option>
                    ))}
                  </select>
                  <select
                    value={formData.startMinute}
                    onChange={(e) => setFormData({ ...formData, startMinute: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    aria-label="Phút bắt đầu (00-59)"
                  >
                    {Array.from({ length: 60 }, (_, i) => pad2(i)).map((mm) => (
                      <option key={mm} value={mm}>
                        {mm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Định dạng 24h (00–23). Preview:{' '}
                <span className="font-semibold text-gray-700">
                  {formatPreview(
                    toTimestampMs(formData.startDate, formData.startHour, formData.startMinute),
                  )}
                </span>
              </p>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <Clock className="w-4 h-4" />
                Thời Gian Kết Thúc
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  min={toYmd(new Date())}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={formData.endHour}
                    onChange={(e) => setFormData({ ...formData, endHour: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    aria-label="Giờ kết thúc (00-23)"
                  >
                    {Array.from({ length: 24 }, (_, i) => pad2(i)).map((hh) => (
                      <option key={hh} value={hh}>
                        {hh}h
                      </option>
                    ))}
                  </select>
                  <select
                    value={formData.endMinute}
                    onChange={(e) => setFormData({ ...formData, endMinute: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    aria-label="Phút kết thúc (00-59)"
                  >
                    {Array.from({ length: 60 }, (_, i) => pad2(i)).map((mm) => (
                      <option key={mm} value={mm}>
                        {mm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Preview:{' '}
                <span className="font-semibold text-gray-700">
                  {formatPreview(
                    toTimestampMs(formData.endDate, formData.endHour, formData.endMinute),
                  )}
                </span>
              </p>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <Users className="w-4 h-4" />
              Số Lượng Người Tham Gia Tối Đa
            </label>
            <input
              type="number"
              required
              min="1"
              value={formData.maxParticipants}
              onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              placeholder="100"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang tạo...' : 'Tạo Sự Kiện'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
