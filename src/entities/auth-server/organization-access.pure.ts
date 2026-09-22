export const DEFAULT_CODEWALK_ALLOWED_ORG_SLUGS = ['ef-global'] as const

export type CodewalkOrganizationAccess =
  | {
      allowed: true
      matchedSlug: string
    }
  | {
      allowed: false
      reason: 'not-allowed-org-member'
    }

export function parseAllowedCodewalkOrganizationSlugs(
  value: string | undefined,
): string[] {
  const source =
    value && value.trim().length > 0
      ? value
      : DEFAULT_CODEWALK_ALLOWED_ORG_SLUGS.join(',')
  const slugs = source
    .split(',')
    .map((slug) => slug.trim().toLowerCase())
    .filter(Boolean)

  return Array.from(new Set(slugs))
}

export function evaluateCodewalkOrganizationAccess(input: {
  allowedSlugs: string[]
  memberSlugs: string[]
}): CodewalkOrganizationAccess {
  const allowed = new Set(input.allowedSlugs.map((slug) => slug.toLowerCase()))

  for (const slug of input.memberSlugs) {
    const normalized = slug.toLowerCase()
    if (allowed.has(normalized)) {
      return { allowed: true, matchedSlug: normalized }
    }
  }

  return { allowed: false, reason: 'not-allowed-org-member' }
}

export function formatCodewalkOrganizationAccessMessage(
  allowedSlugs: string[],
): string {
  const organizations = allowedSlugs.join(', ')
  return `Only members of ${organizations} can access Codewalk. Ask marcin.krawczyk@ef.com to add you to an allowed organization.`
}
