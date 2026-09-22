import { NextResponse } from 'next/server'
import {
  getCurrentCodewalkUser,
  isCurrentCodewalkUserAuthenticated,
} from '@/entities/auth-server'
import { codewalkAuthFailureResponse } from '@/app/api/auth-responses.api'
import { getDeploymentDiagnostics } from '@/entities/deployment'

export const runtime = 'nodejs'

export async function GET() {
  const currentUser = await getCurrentCodewalkUser()

  if (!isCurrentCodewalkUserAuthenticated(currentUser)) {
    return codewalkAuthFailureResponse(
      currentUser,
      'Sign in before checking deployment diagnostics.',
    )
  }

  const diagnostics = getDeploymentDiagnostics()

  return NextResponse.json(diagnostics, { status: diagnostics.ok ? 200 : 503 })
}
