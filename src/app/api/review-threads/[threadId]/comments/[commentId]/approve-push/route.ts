import { NextResponse } from 'next/server'
import {
  getCurrentCodewalkUser,
  isCurrentCodewalkUserAuthenticated,
} from '@/entities/auth-server'
import { codewalkAuthFailureResponse } from '@/app/api/auth-responses.api'
import { upsertAuthenticatedUser } from '@/entities/database'
import {
  approvePullRequestReviewAgentFix,
  PullRequestReviewAgentSessionError,
} from '@/features/pr-review-agent-session'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ commentId: string; threadId: string }>
}

/** Approves a proposed fix and pushes its commit to the PR head branch. */
export async function POST(_request: Request, context: RouteContext) {
  const { commentId, threadId } = await context.params

  const currentUser = await getCurrentCodewalkUser()
  if (!isCurrentCodewalkUserAuthenticated(currentUser)) {
    return codewalkAuthFailureResponse(currentUser, 'Sign in to push a fix.')
  }

  await upsertAuthenticatedUser({
    clerkUserId: currentUser.userId,
    email: currentUser.email,
    name: currentUser.name,
  })

  try {
    const result = await approvePullRequestReviewAgentFix({
      commentId,
      threadId,
    })
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof PullRequestReviewAgentSessionError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      )
    }
    return NextResponse.json(
      { error: 'Pushing the fix failed.' },
      { status: 500 },
    )
  }
}
