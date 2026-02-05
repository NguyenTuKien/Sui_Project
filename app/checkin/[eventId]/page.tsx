"use client"

import CheckInContent from '../CheckInContent'

interface CheckInByIdPageProps {
  params: {
    eventId: string
  }
}

export default function CheckInByIdPage({ params }: CheckInByIdPageProps) {
  return <CheckInContent eventId={params.eventId} />
}
