/**
 * Rolling fewer dice than the ships allow is legal but usually a slip (the pool starts at one
 * Skirmish die), so the battle window's Roll asks first. These pin when it asks and what it says.
 */
import { describe, expect, it } from 'vitest'

import { shortPoolQuestion } from '../src/components/Battle.js'

describe('shortPoolQuestion', () => {
  it('asks when the pool is short of the cap', () => {
    expect(shortPoolQuestion(1, 2)).toBe('Roll 1 die? You can roll up to 2.')
    expect(shortPoolQuestion(2, 5)).toBe('Roll 2 dice? You can roll up to 5.')
  })

  it('does not ask for a full pool', () => {
    expect(shortPoolQuestion(2, 2)).toBeNull()
    // One ship: the default single die is already everything allowed.
    expect(shortPoolQuestion(1, 1)).toBeNull()
  })

  it('asks for an empty pool too', () => {
    expect(shortPoolQuestion(0, 3)).toBe('Roll 0 dice? You can roll up to 3.')
  })
})
