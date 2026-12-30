import { describe, expect, it } from 'vitest'

import { playedCaption } from '../src/components/PlayedCards.js'

describe('a played card under the pointer', () => {
  it.each(['lead', 'surpass', 'pivot'] as const)('names the suit and number of a %s', (kind) => {
    const c = playedCaption({ faction: 'red', cardId: 'Aggression-5', kind }, false, 'Neal')
    expect(c.title).toBe('Aggression 5')
    expect(c.detail).toBe(`Neal — ${kind}`)
  })

  it('never says which card was copied', () => {
    const c = playedCaption({ faction: 'red', cardId: 'Aggression-5', kind: 'copy' }, false, 'Neal')
    expect(`${c.title} ${c.detail}`).not.toMatch(/Aggression|5/)
    expect(c.title).toBe('Face down')
  })

  it('says a card that declared an ambition counts as 0', () => {
    const c = playedCaption({ faction: 'red', cardId: 'Mobilization-3', kind: 'lead' }, true, 'Neal')
    expect(c.title).toBe('Mobilization 3 (counts as 0)')
  })
})
