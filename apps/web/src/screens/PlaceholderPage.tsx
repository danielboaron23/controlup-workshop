// What a page shows until it is designed. Every page in the side menu other than
// Library → Scripts lands here.
import { Icons } from '@cu/ui-kit'

export function PlaceholderPage() {
  return (
    <div className="placeholder">
      <Icons.LayoutGrid aria-hidden className="placeholder-icon" />
      <div className="placeholder-title">Page content placeholder</div>
      <div className="placeholder-desc">Replace this block with your page content</div>
    </div>
  )
}
