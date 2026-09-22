import { NextResponse } from 'next/server'
import {
  getCurrentCodewalkUser,
  isCurrentCodewalkUserAuthenticated,
} from '@/entities/auth-server'
import { codewalkAuthFailureResponse } from '@/app/api/auth-responses.api'
import { getReviewWorkspace } from '@/entities/database'
import { reconcileCodeReviewGuideGenerationForSnapshot } from '@/features/code-review-guide-generation'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ snapshotId: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { snapshotId } = await context.params

  if (!snapshotId.trim()) {
    return NextResponse.json(
      { error: 'A pull request snapshot id is required.' },
      { status: 400 },
    )
  }

  const currentUser = await getCurrentCodewalkUser()

  if (!isCurrentCodewalkUserAuthenticated(currentUser)) {
    return codewalkAuthFailureResponse(
      currentUser,
      'Sign in to open this guided review.',
    )
  }

  // Ground-truth check: if the daemon already finished this generation's job,
  // finalize it now so this poll response reflects the outcome. Never throws.
  await reconcileCodeReviewGuideGenerationForSnapshot(snapshotId)

  const workspace = await getReviewWorkspace(snapshotId)

  if (!workspace) {
    return NextResponse.json(
      { error: 'Review workspace was not found.' },
      { status: 404 },
    )
  }

  return NextResponse.json(workspace, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
