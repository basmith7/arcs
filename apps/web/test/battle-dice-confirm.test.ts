/**
 * Rolling fewer dice than the ships allow is legal but usually a slip, so the battle window's Roll
 * asks first. These pin when it asks and what it says.
 */
import { defaultRegistry, startGame } from '@arcs/engine'
import type { Action, Continue } from '@arcs/engine'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Battle, shortPoolQuestion } from '../src/components/Battle.js'

describe('shortPoolQuestion', () => {
  it('asks when the pool is short of the cap', () => {
    expect(shortPoolQuestion(1, 2)).toBe('Roll 1 die? You can roll up to 2.')
    expect(shortPoolQuestion(2, 5)).toBe('Roll 2 dice? You can roll up to 5.')
  })

  it('does not ask for a full pool', () => {
    expect(shortPoolQuestion(2, 2)).toBeNull()
    expect(shortPoolQuestion(1, 1)).toBeNull()
  })

  it('asks for an empty pool too', () => {
    expect(shortPoolQuestion(0, 3)).toBe('Roll 0 dice? You can roll up to 3.')
  })
})

describe('the dice pool opens full of Skirmish dice', () => {
  // The slip behind the confirm: the pool used to open at one Skirmish die, so an untouched Roll
  // with two ships present rolled one (live game 158107d8, 2026-11-30). Skirmish never hits the
  // roller, so every allowed one is the risk-free start.
  it('starts at every Skirmish die the ships allow', () => {
    const state = startGame(
      { board: 'Board4MixUp1', factions: ['red', 'yellow', 'blue', 'white'], seed: 1 },
      defaultRegistry(),
    ).state
    const actions: Action[] = []
    for (let skirmish = 0; skirmish <= 2; skirmish++) {
      for (let assault = 0; assault + skirmish <= 2; assault++) {
        if (skirmish + assault === 0) continue
        actions.push({ type: 'battle/roll', faction: 'red', system: '4-Arrow', enemy: 'blue', skirmish, assault, raid: 0 })
      }
    }
    const cont: Continue = { kind: 'ask', faction: 'red', prompt: 'red — gather your dice', actions }
    const html = renderToStaticMarkup(createElement(Battle, { state, cont }))
    expect(html).toContain('2 of 2 dice')
  })
})
