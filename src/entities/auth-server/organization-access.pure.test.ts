import { describe, expect, it } from 'vitest'
import {
  evaluateCodewalkOrganizationAccess,
  formatCodewalkOrganizationAccessMessage,
  parseAllowedCodewalkOrganizationSlugs,
} from './organization-access.pure'

describe('parseAllowedCodewalkOrganizationSlugs', () => {
  it('defaults to ef-global', () => {
    expect(parseAllowedCodewalkOrganizationSlugs(undefined)).toEqual([
      'ef-global',
    ])
  })

  it('defaults to ef-global when the environment value is empty', () => {
    expect(parseAllowedCodewalkOrganizationSlugs('  ')).toEqual(['ef-global'])
  })

  it('normalizes comma-separated organization slugs', () => {
    expect(
      parseAllowedCodewalkOrganizationSlugs(' ef-global, Other-Org,EF-GLOBAL '),
    ).toEqual(['ef-global', 'other-org'])
  })
})

describe('evaluateCodewalkOrganizationAccess', () => {
  it('allows membership in any configured organization', () => {
    expect(
      evaluateCodewalkOrganizationAccess({
        allowedSlugs: ['ef-global', 'other-org'],
        memberSlugs: ['personal', 'Other-Org'],
      }),
    ).toEqual({ allowed: true, matchedSlug: 'other-org' })
  })

  it('denies users outside the configured organizations', () => {
    expect(
      evaluateCodewalkOrganizationAccess({
        allowedSlugs: ['ef-global'],
        memberSlugs: ['personal'],
      }),
    ).toEqual({ allowed: false, reason: 'not-allowed-org-member' })
  })
})

describe('formatCodewalkOrganizationAccessMessage', () => {
  it('names the configured organization slugs', () => {
    expect(
      formatCodewalkOrganizationAccessMessage(['ef-global', 'other-org']),
    ).toContain('ef-global, other-org')
  })
})
