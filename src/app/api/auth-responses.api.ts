import { NextResponse } from 'next/server'
import type { CurrentCodewalkUser } from '@/entities/auth-server'

export function codewalkAuthFailureResponse(
  user: Exclude<CurrentCodewalkUser, { status: 'authenticated' }>,
  signedOutMessage: string,
) {
  if (user.status === 'misconfigured') {
    return NextResponse.json(
      {
        error: `Clerk is not configured. Missing: ${user.missingKeys.join(', ')}.`,
      },
      { status: 503 },
    )
  }

  if (user.status === 'unauthorized') {
    return NextResponse.json({ error: user.message }, { status: 403 })
  }

  return NextResponse.json({ error: signedOutMessage }, { status: 401 })
}
