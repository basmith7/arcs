/**
 * A card floated beside whatever the pointer is on: a name in the log, a card in the played rail.
 *
 * Portalled to `body` and positioned in viewport coordinates, for the reason `CardZoom` documents:
 * the log and the played rail both scroll, so anything positioned within either would be clipped
 * by it.
 *
 * Flipped to whichever side has room, because the log column hugs the right edge of the
 * window: opening rightwards there would put the card mostly off screen.
 */

import { createPortal } from 'react-dom'

/** The floated art and its caption, in px. Kept in step with `.log-preview` in styles.css. */
const PREVIEW_W = 240
const ART_H = 336
const CAPTION_H = 52
const GAP = 10

export function CardPreview({
  src,
  at,
  caption,
}: {
  src: string
  /** The box the pointer is over. */
  at: DOMRect
  caption?: { title: string; detail: string }
}): JSX.Element {
  const height = ART_H + (caption === undefined ? 0 : CAPTION_H)
  const room = window.innerWidth - at.right
  const left = room > PREVIEW_W + GAP ? at.right + GAP : Math.max(GAP, at.left - PREVIEW_W - GAP)
  // The header paints over this (it outranks every float), so the usable window starts below it.
  const ceiling = (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0) + GAP
  // Centred on the target, then pulled back inside the window at the top and the bottom.
  const top = Math.min(
    Math.max(ceiling, at.top + at.height / 2 - height / 2),
    Math.max(ceiling, window.innerHeight - height - GAP),
  )
  return createPortal(
    <div className="log-preview" style={{ left, top }} role="presentation">
      <img src={src} alt="" draggable={false} />
      {caption === undefined ? null : (
        <div className="log-preview-caption">
          <b>{caption.title}</b>
          <span>{caption.detail}</span>
        </div>
      )}
    </div>,
    document.body,
  )
}
