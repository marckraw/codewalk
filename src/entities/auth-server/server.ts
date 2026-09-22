import { auth, clerkClient, currentUser } from '@clerk/nextjs/server'
import {
  evaluateCodewalkOrganizationAccess,
  formatCodewalkOrganizationAccessMessage,
  parseAllowedCodewalkOrganizationSlugs,
} from './organization-access.pure'
import {
  getAllowedCodewalkOrganizationSlugs,
  getMissingClerkEnvironmentKeys,
  isClerkServerConfigured,
} from './server-config'

export type CurrentCodewalkUser =
  | {
      allowedOrganizationSlug: string
      email: string | null
      name: string | null
      status: 'authenticated'
      userId: string
    }
  | {
      missingKeys: string[]
      status: 'misconfigured'
    }
  | {
      status: 'signed-out'
    }
  | {
      allowedOrganizationSlugs: string[]
      email: string | null
      message: string
      name: string | null
      reason: 'membership-check-failed' | 'not-allowed-org-member'
      status: 'unauthorized'
      userId: string
    }

export type AuthenticatedCodewalkUser = Extract<
  CurrentCodewalkUser,
  { status: 'authenticated' }
>

export function isCurrentCodewalkUserAuthenticated(
  user: CurrentCodewalkUser,
): user is AuthenticatedCodewalkUser {
  return user.status === 'authenticated'
}

export async function getCurrentCodewalkUser(): Promise<CurrentCodewalkUser> {
  if (!isClerkServerConfigured()) {
    return {
      missingKeys: getMissingClerkEnvironmentKeys(),
      status: 'misconfigured',
    }
  }

  const { isAuthenticated, userId } = await auth()

  if (!isAuthenticated || !userId) {
    return { status: 'signed-out' }
  }

  const user = await currentUser()
  const allowedOrganizationSlugs = parseAllowedCodewalkOrganizationSlugs(
    getAllowedCodewalkOrganizationSlugs(),
  )
  const membershipAccess = await getCodewalkOrganizationAccess({
    allowedOrganizationSlugs,
    userId,
  })

  if (!membershipAccess.allowed) {
    return {
      allowedOrganizationSlugs,
      email: user?.primaryEmailAddress?.emailAddress ?? null,
      message: formatCodewalkOrganizationAccessMessage(
        allowedOrganizationSlugs,
      ),
      name: user?.fullName ?? user?.username ?? null,
      reason: membershipAccess.reason,
      status: 'unauthorized',
      userId,
    }
  }

  return {
    allowedOrganizationSlug: membershipAccess.matchedSlug,
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    name: user?.fullName ?? user?.username ?? null,
    status: 'authenticated',
    userId,
  }
}

async function getCodewalkOrganizationAccess(input: {
  allowedOrganizationSlugs: string[]
  userId: string
}) {
  try {
    return evaluateCodewalkOrganizationAccess({
      allowedSlugs: input.allowedOrganizationSlugs,
      memberSlugs: await listCodewalkOrganizationMembershipSlugs(input.userId),
    })
  } catch {
    return {
      allowed: false as const,
      reason: 'membership-check-failed' as const,
    }
  }
}

async function listCodewalkOrganizationMembershipSlugs(userId: string) {
  const client = await clerkClient()
  const limit = 100
  let offset = 0
  let totalCount = Number.POSITIVE_INFINITY
  const slugs: string[] = []

  while (offset < totalCount) {
    const memberships = await client.users.getOrganizationMembershipList({
      limit,
      offset,
      userId,
    })

    totalCount = memberships.totalCount
    slugs.push(
      ...memberships.data.map((membership) => membership.organization.slug),
    )

    if (memberships.data.length === 0) {
      break
    }

    offset += memberships.data.length
  }

  return slugs
}
