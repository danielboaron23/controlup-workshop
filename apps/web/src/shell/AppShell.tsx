// The frame around every page: top bar, side menu, and the AI Assistant panel.
// A page is passed in as children and renders its own <main class="content">.
import { organization } from '@controlup/data'
import { Icons, PulseAvatar, PulseButton, PulseIconButton, PulseInput, TextButton } from '@cu/ui-kit'
import { type ReactNode, useRef, useState } from 'react'
import { AccountMenu } from './AccountMenu'
import { AiGradient, AssistantPanel, SparkIcon } from './AssistantPanel'
import { MainNav } from './MainNav'
import './shell.css'
import { setTheme, usePulseDocument, useTheme } from './theme'

export function AppShell({ selectedPageId, onNavigate, children }: { selectedPageId: string; onNavigate: (pageId: string) => void; children: ReactNode }) {
  const theme = useTheme()
  usePulseDocument(theme)

  const [query, setQuery] = useState('')
  const [navOpen, setNavOpen] = useState(true)
  const [assistantOpen, setAssistantOpen] = useState(false)

  // When the assistant goes full screen the side menu collapses, and comes back after.
  const navOpenBeforeFullscreen = useRef<boolean | undefined>(undefined)
  const onAssistantPosition = (position: string) => {
    if (position === 'fullscreen') {
      if (navOpenBeforeFullscreen.current === undefined) navOpenBeforeFullscreen.current = navOpen
      setNavOpen(false)
    } else if (navOpenBeforeFullscreen.current !== undefined) {
      setNavOpen(navOpenBeforeFullscreen.current)
      navOpenBeforeFullscreen.current = undefined
    }
  }

  return (
    <>
      <AiGradient />
      <div className="app">
        <header className="topbar">
          <div className="topbar-start">
            <Icons.CompanyLogo aria-label="ControlUp" className="company-logo" role="img" />
            <div className="partner">
              <PulseAvatar initials={organization.initials} size="medium" />
              <TextButton rightIcon={Icons.ChevronDown} underline={false} variant="neutral" weight="bold">
                {organization.name}
              </TextButton>
            </div>
          </div>
          <div className="topbar-search">
            <PulseInput
              aria-label="Search"
              placeholder="Search resources, products, users…"
              prefixIcon={Icons.Search}
              value={query}
              onValueChange={setQuery}
            />
          </div>
          <div className="topbar-end">
            <PulseButton className="hide-narrow" leftIcon={Icons.Plus} size="large" variant="standard-ghost">
              Feedback
            </PulseButton>
            <PulseButton
              aria-pressed={assistantOpen}
              leftIcon={SparkIcon}
              onClick={() => setAssistantOpen(!assistantOpen)}
              size="large"
              variant="standard-ghost"
            >
              AI Assistant
            </PulseButton>
            <span className="notif">
              <PulseIconButton aria-label="Notifications, 1 new" icon={Icons.AlertBell} variant="standard-ghost" />
              <i aria-hidden="true" />
            </span>
            <PulseIconButton aria-label="Help" icon={Icons.CircleQuestionMark} variant="standard-ghost" />
            <AccountMenu theme={theme} onTheme={setTheme} />
          </div>
        </header>
        <div className="shell">
          <div className="nav-host">
            <MainNav selectedPageId={selectedPageId} open={navOpen} onOpenChange={setNavOpen} onNavigate={onNavigate} />
          </div>
          {children}
          {assistantOpen && <AssistantPanel onClose={() => setAssistantOpen(false)} onPositionChange={onAssistantPosition} />}
        </div>
      </div>
    </>
  )
}
