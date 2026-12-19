import { describe, it, expect, vi } from 'vitest'
import { requireRole, ownershipScope } from '../../src/modules/auth/index.js'
import { ROLES } from '../../src/modules/users/index.js'
import { HttpError } from '../../src/shared/httpError.js'

const associate = { id: 'user-a', role: ROLES.ASSOCIATE }
const lead = { id: 'user-l', role: ROLES.LEAD }

describe('requireRole', () => {
  const leadOnly = requireRole(ROLES.LEAD)

  it('lets an allowed role through', () => {
    const next = vi.fn()
    leadOnly({ user: lead }, {}, next)
    expect(next).toHaveBeenCalledOnce()
  })

  it('blocks any other role with 403', () => {
    const next = vi.fn()
    let error
    try {
      leadOnly({ user: associate }, {}, next)
    } catch (err) {
      error = err
    }

    expect(error).toBeInstanceOf(HttpError)
    expect(error.status).toBe(403)
    expect(next).not.toHaveBeenCalled()
  })

  it('accepts more than one allowed role', () => {
    const next = vi.fn()
    requireRole(ROLES.ASSOCIATE, ROLES.LEAD)({ user: associate }, {}, next)
    expect(next).toHaveBeenCalledOnce()
  })
})

describe('ownershipScope', () => {
  it('limits an associate to agencies they own', () => {
    expect(ownershipScope(associate)).toEqual({ owner: 'user-a' })
  })

  it('gives a lead no limit', () => {
    expect(ownershipScope(lead)).toEqual({})
  })
})
