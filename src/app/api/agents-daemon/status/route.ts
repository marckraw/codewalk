import { NextResponse } from 'next/server'
import { getAgentsDaemonStatus } from '@/entities/agents-daemon'
import {
  getCurrentCodewalkUser,
  isCurrentCodewalkUserAuthenticated,
} from '@/entities/auth-server'
import { codewalkAuthFailureResponse } from '@/app/api/auth-responses.api'

export async function GET() {
  const currentUser = await getCurrentCodewalkUser()

  if (!isCurrentCodewalkUserAuthenticated(currentUser)) {
    return codewalkAuthFailureResponse(
      currentUser,
      'Sign in before checking agents-daemon status.',
    )
  }

  const result = await getAgentsDaemonStatus()

  return NextResponse.json(result, { status: result.ok ? 200 : 503 })
}
