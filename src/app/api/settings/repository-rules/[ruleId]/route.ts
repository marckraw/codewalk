import { NextResponse } from 'next/server'
import {
  getCurrentCodewalkUser,
  isCurrentCodewalkUserAuthenticated,
} from '@/entities/auth-server'
import { codewalkAuthFailureResponse } from '@/app/api/auth-responses.api'
import { deleteRepositoryReviewRule } from '@/entities/database'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ ruleId: string }>
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { ruleId } = await context.params

  if (!ruleId.trim()) {
    return NextResponse.json(
      { error: 'A repository rule id is required.' },
      { status: 400 },
    )
  }

  const currentUser = await getCurrentCodewalkUser()

  if (!isCurrentCodewalkUserAuthenticated(currentUser)) {
    return codewalkAuthFailureResponse(
      currentUser,
      'Sign in to manage repository rules.',
    )
  }

  const deleted = await deleteRepositoryReviewRule(ruleId)

  if (!deleted) {
    return NextResponse.json(
      { error: 'Repository rule was not found.' },
      { status: 404 },
    )
  }

  return NextResponse.json({ rule: deleted, status: 'deleted' })
}
