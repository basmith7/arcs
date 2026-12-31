/**
 * The round's card-play area, down the left of the board — mimicking the physical board,
 * which has two gold-framed slots: a tall SURPASS, COPY OR PIVOT slot above a single LEAD
 * slot, with the labels running vertically up the frame edge.
 *
 * Fed by `state.roundPlays`, so it shows the current round only and clears when the next
 * round starts, exactly like the physical board. Copied cards are shown face down, as they
 * are played in the real game.
 *
 * The cards lie on their side at rail size, which is where they are but not where they can be
 * read: hovering one stands it up at reading size beside the rail, with its suit in words.
 */

import { parseCardId } from '@arcs/engine'
import type { GameState, RoundPlay } from '@arcs/engine'
import { useState } from 'react'

import { liveFlash, playedCardFlash } from '../turn-events.js'
import { store, useTurnUi } from '../store.js'
import { colorOf } from '../theme.js'
import { CardFace, actionArt, actionBack } from './CardFace.js'
import { CardPreview } from './CardPreview.js'

export function PlayedCards({ state }: { state: GameState }): JSX.Element {
  const lead = state.roundPlays.find((p) => p.kind === 'lead')
  const follows = state.roundPlays.filter((p) => p.kind !== 'lead')
  // Declaring an ambition zeroes the played card; the zero marker goes on top of it.
  const zeroedCard = state.lead?.zeroed === true ? state.lead.cardId : undefined

  // Someone else's lead, surpass, copy or pivot flashes the card just laid down (see turn-events.ts).
  useTurnUi()
  const flash = liveFlash(store.turnEvents, performance.now(), playedCardFlash)

  return (
    <div className="play-rail">
      <Slot label="Surpass, Copy or Pivot" plays={follows} tall zeroedCard={zeroedCard} flash={flash} />
      <Slot label="Lead" plays={lead ? [lead] : []} zeroedCard={zeroedCard} flash={flash} />
    </div>
  )
}

function Slot({
  label,
  plays,
  tall = false,
  zeroedCard,
  flash,
}: {
  label: string
  plays: RoundPlay[]
  tall?: boolean
  zeroedCard?: string | undefined
  flash?: { value: string; id: number } | undefined
}): JSX.Element {
  return (
    <div className={`play-slot${tall ? ' tall' : ''}`}>
      <div className="slot-label">{label}</div>
      <div className="slot-cards">
        {plays.length === 0 ? (
          <div className="slot-empty" />
        ) : (
          plays.map((p) => (
            <PlayedCard
              key={
                flash?.value === p.cardId
                  ? `${p.faction}-${p.cardId}-evt-${flash.id}`
                  : `${p.faction}-${p.cardId}`
              }
              play={p}
              zeroed={p.cardId === zeroedCard}
              flashing={flash?.value === p.cardId}
            />
          ))
        )}
      </div>
    </div>
  )
}

/** What the raised card says under its art. A Copy is face down, so it never names the card. */
export function playedCaption(
  play: RoundPlay,
  zeroed: boolean,
  who: string,
): { title: string; detail: string } {
  const card = parseCardId(play.cardId)
  const name = `${card.suit} ${card.strength}${zeroed ? ' (counts as 0)' : ''}`
  return {
    title: play.kind === 'copy' ? 'Face down' : name,
    detail: `${who} — ${play.kind}`,
  }
}

function PlayedCard({
  play,
  zeroed,
  flashing,
}: {
  play: RoundPlay
  zeroed: boolean
  flashing: boolean
}): JSX.Element {
  // Held per card, so a card cleared from under the pointer at round end takes its preview along.
  const [at, setAt] = useState<DOMRect | null>(null)
  const faceDown = play.kind === 'copy'
  return (
    <div
      className={`slot-card${flashing ? ' evt-flash' : ''}`}
      style={{ borderColor: colorOf(play.faction) }}
      onMouseEnter={(e) => setAt(e.currentTarget.getBoundingClientRect())}
      onMouseLeave={() => setAt(null)}
    >
      {/* Card and token share one rotated frame, so the token sits on the card in
          its own coordinates — the 0 lands over the printed number. */}
      <div className="slot-card-rot">
        {faceDown ? (
          <img className="cardface" src={actionBack()} alt="face down" />
        ) : (
          <CardFace cardId={play.cardId} />
        )}
        {zeroed ? (
          <div className="ambition-token">
            <span className="at-zero" />
            <span className="at-text">
              Ambition
              <br />
              Declared
            </span>
          </div>
        ) : null}
      </div>
      <span className="slot-tag" style={{ background: colorOf(play.faction) }}>
        {play.kind}
      </span>
      {at === null ? null : (
        <CardPreview
          src={faceDown ? actionBack() : actionArt(play.cardId)}
          at={at}
          caption={playedCaption(play, zeroed, store.nameOf(play.faction))}
        />
      )}
    </div>
  )
}
