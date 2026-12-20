// The "+2" badge at the end of a tag list. Clicking it opens a popover with the rest.
import { Icons, PulseBadge, PulseIconButton, PulsePopover } from '@cu/ui-kit'
import { useRef, useState } from 'react'

export function TagOverflow({ tags }: { tags: string[] }) {
  const [open, setOpen] = useState(false)
  const badge = useRef(null)
  return (
    <span className="scr-more">
      <PulseBadge
        reference={badge}
        size="small"
        variant="neutral-secondary"
        suffixIcon={open ? Icons.ChevronUp : Icons.ChevronDown}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        +{tags.length}
      </PulseBadge>
      <PulsePopover opened={open} reference={badge} onClose={() => setOpen(false)} placement="bottom-start">
        <div className="scr-more-pop" role="dialog" aria-label="Additional values">
          <div className="scr-more-head">
            <span className="scr-more-title">Additional values ({tags.length})</span>
            <PulseIconButton aria-label="Close" icon={Icons.X} onClick={() => setOpen(false)} size="small" variant="standard-ghost" />
          </div>
          <div className="scr-more-tags">
            {tags.map((tag) => (
              <PulseBadge key={tag} size="small" variant="neutral-secondary">
                {tag}
              </PulseBadge>
            ))}
          </div>
        </div>
      </PulsePopover>
    </span>
  )
}
