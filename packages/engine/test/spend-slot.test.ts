import { describe, expect, it } from 'vitest'

import {
  Continue as C,
  advance,
  contentsOf,
  defaultRegistry,
  gain,
  slotsOf,
  startGame,
  unhandled,
} from '../src/index.js'
import { ResourceSlot, parseResourceToken, slotKeys } from '../src/resources.js'
import type { Action, GameState } from '../src/index.js'

/**
 * A payment takes the token a raider would pay least for.
 *
 * Live game 158107d8 (2026-11-30): red held four Relics in slots worth 3, 1, 1 and 2 keys, spent
 * one in the Prelude to Secure, and the engine took the first in slot order, the 3-key one.
 * That left the two cheapest-to-raid Relics for blue's fleet next door. Same-resource tokens differ
 * only in where they sit, so the payment should take the one in the cheapest slot.
 */

const registry = defaultRegistry()
const terminal = defaultRegistry().register({
  id: 'test-terminal',
  perform: (state: GameState, action: { type: string }) => unhandled(state),
})

/** Red holds Material in slot 0 (3 keys) and slot 1 (1 key), nothing else. */
function twoMaterials(): GameState {
  let state = startGame({ board: 'Board3MixUp', factions: ['red', 'yellow', 'blue'], seed: 1 }, registry).state
  const contents = new Map(state.resources.contents)
  const at = new Map(state.resources.at)
  for (let i = 0; i < 6; i++) {
    const slot = ResourceSlot.citySlot('red', i)
    for (const token of contents.get(slot) ?? []) {
      const supply = ResourceSlot.supply(parseResourceToken(token).resource)
      contents.set(supply, [...(contents.get(supply) ?? []), token])
      at.set(token, supply)
    }
    contents.set(slot, [])
  }
  state = { ...state, resources: { ...state.resources, contents, at }, ruleChain: [...state.ruleChain, 'test-terminal'] }
  for (let i = 0; i < 2; i++) {
    state = { ...state, resources: gain(state.resources, slotsOf(state, 'red'), 'Material').tracker }
  }
  return state
}

const held = (state: GameState, index: number): string[] =>
  contentsOf(state.resources, ResourceSlot.citySlot('red', index)).map((t) => parseResourceToken(t).resource)

function offeredSpend(state: GameState): Action {
  const menu = advance(state, { type: 'turn/prelude', faction: 'red', suit: 'Aggression', pips: 1 }, terminal).continue
  if (menu.kind !== 'ask') throw new Error(`expected the Prelude menu, got ${menu.kind}`)
  const spend = menu.actions.find((a) => a.type === 'turn/prelude-spend' && a['resource'] === 'Material')
  if (spend === undefined) throw new Error('no Material spend on the Prelude menu')
  return spend
}

describe('paying a resource takes it from the cheapest slot', () => {
  it('starts with Material in a 3-key and a 1-key slot', () => {
    const state = twoMaterials()
    expect([slotKeys(ResourceSlot.citySlot('red', 0)), slotKeys(ResourceSlot.citySlot('red', 1))]).toEqual([3, 1])
    expect([held(state, 0), held(state, 1)]).toEqual([['Material'], ['Material']])
  })

  it('a Prelude spend offered now leaves the 3-key slot filled', () => {
    const state = twoMaterials()
    const after = advance(state, offeredSpend(state), terminal).state
    expect(held(after, 0)).toEqual(['Material'])
    expect(held(after, 1)).toEqual([])
  })

  it('a spend journaled before the fix (no flag) replays as it was played', () => {
    const state = twoMaterials()
    const { cheapest: _, ...legacy } = offeredSpend(state)
    const after = advance(state, legacy as Action, terminal).state
    expect(held(after, 0)).toEqual([])
    expect(held(after, 1)).toEqual(['Material'])
  })
})
