import { NextResponse } from 'next/server'
import {
  getCurrentCodewalkUser,
  isCurrentCodewalkUserAuthenticated,
} from '@/entities/auth-server'
import { codewalkAuthFailureResponse } from '@/app/api/auth-responses.api'
import {
  listRepositoryReviewRules,
  upsertAuthenticatedUser,
  upsertRepositoryReviewRule,
} from '@/entities/database'
import { parseGitHubRepositoryInput } from '@/entities/github'

export const runtime = 'nodejs'

export async function GET() {
  const currentUser = await getCurrentCodewalkUser()

  if (!isCurrentCodewalkUserAuthenticated(currentUser)) {
    return codewalkAuthFailureResponse(
      currentUser,
      'Sign in to manage repository rules.',
    )
  }

  const rules = await listRepositoryReviewRules()

  return NextResponse.json(
    { rules },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: Request) {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Request body must be JSON.' },
      { status: 400 },
    )
  }

  const repositoryInput =
    typeof body === 'object' &&
    body &&
    'repository' in body &&
    typeof body.repository === 'string'
      ? body.repository
      : null
  const rule =
    typeof body === 'object' && body && 'rule' in body ? body.rule : null

  if (!repositoryInput) {
    return NextResponse.json(
      { error: 'A repository URL or owner/repo is required.' },
      { status: 400 },
    )
  }

  if (rule !== 'allow' && rule !== 'block') {
    return NextResponse.json(
      { error: 'The rule must be either "allow" or "block".' },
      { status: 400 },
    )
  }

  const parsed = parseGitHubRepositoryInput(repositoryInput)

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const currentUser = await getCurrentCodewalkUser()

  if (!isCurrentCodewalkUserAuthenticated(currentUser)) {
    return codewalkAuthFailureResponse(
      currentUser,
      'Sign in to manage repository rules.',
    )
  }

  const user = await upsertAuthenticatedUser({
    clerkUserId: currentUser.userId,
    email: currentUser.email,
    name: currentUser.name,
  })
  const saved = await upsertRepositoryReviewRule({
    createdByUserId: user.id,
    owner: parsed.repository.owner,
    repo: parsed.repository.repo,
    rule,
  })

  return NextResponse.json({ rule: saved }, { status: 201 })
}
