import { findPage } from '@controlup/data'
import { PageHeader } from './components/PageHeader'
import { href, navigate, useRoute } from './router'
import { NewScriptPage } from './screens/new-script/NewScriptPage'
import { PlaceholderPage } from './screens/PlaceholderPage'
import { ScriptsOverlays } from './screens/library/ScriptsOverlays'
import { ScriptsTab } from './screens/library/ScriptsTab'
import { AppShell } from './shell/AppShell'

export default function App() {
  const route = useRoute()
  const page = findPage(route.pageId)!

  // In the side menu, "Settings" opens the settings menu and its first page.
  const openPage = (pageId: string) => navigate(href.page(pageId === 'settings' ? 'user-settings' : pageId))

  if (route.view === 'new-script') {
    return (
      <AppShell selectedPageId="library" onNavigate={openPage}>
        <NewScriptPage />
      </AppShell>
    )
  }

  const isScripts = route.pageId === 'library' && route.tab === 'Scripts'
  return (
    <AppShell selectedPageId={route.pageId} onNavigate={openPage}>
      <main className="content">
        <div className="page-layout">
          <PageHeader page={page} tab={route.tab} onTabChange={(tab) => navigate(href.page(page.id, tab))} onPageChange={openPage} />
          {isScripts ? <ScriptsTab route={route} /> : <PlaceholderPage />}
        </div>
      </main>
      {isScripts && <ScriptsOverlays route={route} />}
    </AppShell>
  )
}
