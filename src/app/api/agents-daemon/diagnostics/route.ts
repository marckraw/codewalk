import { NextResponse } from 'next/server'
import { checkAgentsDaemonConnection } from '@/entities/agents-daemon'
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
      'Sign in before checking agents-daemon diagnostics.',
    )
  }

  const result = await checkAgentsDaemonConnection()

  return NextResponse.json(result, { status: result.ok ? 200 : 503 })
}
