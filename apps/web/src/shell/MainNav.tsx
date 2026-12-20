// The side menu. Its content comes from packages/data/src/nav.ts.
import { footerNav, mainNav, type NavGroup, settingsNav } from '@controlup/data'
import { Icons, type PulseIconName, SideNav } from '@cu/ui-kit'

const icon = (name?: string) => (name ? Icons[name as PulseIconName] : undefined)

function Groups({ groups, selectedPageId }: { groups: NavGroup[]; selectedPageId: string }) {
  return (
    <>
      {groups.map((group) =>
        group.items ? (
          <SideNav.Group key={group.id} icon={icon(group.icon)} id={group.id} label={group.label}>
            {group.items.map((page) => (
              <SideNav.SubItem key={page.id} id={page.id} label={page.label} selected={page.id === selectedPageId} />
            ))}
          </SideNav.Group>
        ) : (
          <SideNav.Item key={group.id} icon={icon(group.icon)} id={group.id} label={group.label} selected={group.id === selectedPageId} />
        ),
      )}
    </>
  )
}

export function MainNav({
  selectedPageId,
  open,
  onOpenChange,
  onNavigate,
}: {
  selectedPageId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: (pageId: string) => void
}) {
  return (
    <SideNav
      aria-label="Main navigation"
      drillDownViews={['settings']}
      initiallyExpanded={['operations']}
      onItemClick={onNavigate}
      onOpenChange={onOpenChange}
      open={open}
    >
      <SideNav.View id="main">
        <SideNav.List>
          <Groups groups={mainNav} selectedPageId={selectedPageId} />
        </SideNav.List>
        <SideNav.Separator />
        <SideNav.Footer>
          <Groups groups={footerNav} selectedPageId={selectedPageId} />
        </SideNav.Footer>
      </SideNav.View>
      {/* Clicking Settings swaps the menu for this view. */}
      <SideNav.View id="settings">
        <SideNav.Back>Back to main menu</SideNav.Back>
        <SideNav.List>
          <Groups groups={settingsNav} selectedPageId={selectedPageId} />
        </SideNav.List>
      </SideNav.View>
    </SideNav>
  )
}
