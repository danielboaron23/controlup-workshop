// The avatar at the end of the top bar: account links, and the theme switcher.
import { user } from '@controlup/data'
import { Icons, Menu, PulseAvatar, PulseSwitch, SegmentedControl } from '@cu/ui-kit'
import { isDark, isPulse, makeTheme, type Theme } from './theme'

const noop = () => {}
const Avatar = () => <PulseAvatar initials={user.initials} size="medium" />

function ThemeSwitcher({ theme, onTheme }: { theme: Theme; onTheme: (theme: Theme) => void }) {
  return (
    <div aria-label="Theme" className="theme-switcher" role="group">
      <span className="theme-switcher-title">Theme</span>
      <SegmentedControl.Root
        ariaLabel="Color mode"
        layout="fill"
        size="small"
        value={isDark(theme) ? 'dark' : 'light'}
        onValueChange={(mode: string) => onTheme(makeTheme(mode === 'dark', isPulse(theme)))}
      >
        <SegmentedControl.Item prefixIcon={Icons.Sun} value="light">
          Light
        </SegmentedControl.Item>
        <SegmentedControl.Item prefixIcon={Icons.Moon} value="dark">
          Dark
        </SegmentedControl.Item>
      </SegmentedControl.Root>
      <div className="theme-toggle">
        <Icons.Blend aria-hidden className="theme-toggle-icon" />
        <span className="theme-toggle-label" id="theme-pulse-label" onClick={() => onTheme(makeTheme(isDark(theme), !isPulse(theme)))}>
          Pulse colors
        </span>
        <PulseSwitch
          ariaLabelledby="theme-pulse-label"
          checked={isPulse(theme)}
          onChange={(on: boolean) => onTheme(makeTheme(isDark(theme), on))}
        />
      </div>
    </div>
  )
}

export function AccountMenu({ theme, onTheme }: { theme: Theme; onTheme: (theme: Theme) => void }) {
  return (
    <Menu.Root>
      <Menu.IconButtonTrigger aria-label="Account menu" className="avatar-trigger" icon={Avatar} size="medium" variant="transparent-ghost" />
      <Menu.Popover placement="bottom-end">
        <Menu.List
          aria-label="Account"
          withScroll={false}
          footer={{ static: true, render: () => <ThemeSwitcher onTheme={onTheme} theme={theme} /> }}
          header={
            <div className="account-header">
              <PulseAvatar initials={user.initials} size="large" />
              <div>
                <div className="account-name">{user.name}</div>
                <div className="account-email">{user.email}</div>
              </div>
            </div>
          }
        >
          <Menu.Item id="profile" label="My profile" onClick={noop} prefixIcon={Icons.User} />
          <Menu.Item id="org" label="Change organization" onClick={noop} prefixIcon={Icons.Building} />
          <Menu.Item id="api" label="API key management" onClick={noop} prefixIcon={Icons.KeyRound} />
          <Menu.Item id="cs-hub" label="Customer success hub" onClick={noop} prefixIcon={Icons.BookOpen} suffixIcon={Icons.ExternalLink} />
          <Menu.Item id="tenant" label="Create Tenant Manager" onClick={noop} prefixIcon={Icons.Plus} />
          <Menu.Item id="feedback" label="Give feedback" onClick={noop} prefixIcon={Icons.MessageSquare} />
          <Menu.Item id="help" label="Help center" onClick={noop} prefixIcon={Icons.CircleQuestionMark} />
          <Menu.Divider />
          <Menu.Item id="logout" label="Log out" onClick={noop} prefixIcon={Icons.LogOut} variant="destructive" />
        </Menu.List>
      </Menu.Popover>
    </Menu.Root>
  )
}
