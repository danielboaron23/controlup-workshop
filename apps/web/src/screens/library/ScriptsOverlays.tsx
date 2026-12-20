// Everything that opens on top of Library → Scripts: the delete confirmation, the Run panel
// and the import dialog. Which one is open comes from the address bar (see src/router.ts),
// so each of these states has its own link.
import { ConfirmationModal } from '@cu/ui-kit'
import { href, navigate, type Route } from '../../router'
import { ImportLibraryDialog } from './ImportLibraryDialog'
import { deleteScript, findScript } from './library-store'
import { RunPanel } from './RunPanel'

export function ScriptsOverlays({ route }: { route: Route }) {
  const close = () => navigate(href.scripts())
  const toDelete = findScript(route.deleteId)
  const toRun = findScript(route.run)

  return (
    <>
      <ConfirmationModal
        isOpen={!!toDelete}
        title="Delete script?"
        description={toDelete ? `“${toDelete.name}” will be permanently deleted. This can’t be undone.` : ''}
        confirmText="Delete script"
        cancelText="Cancel"
        variant="destructive"
        onConfirm={() => {
          if (toDelete) deleteScript(toDelete.id)
          close()
        }}
        onCancel={close}
        onClose={close}
      />
      <RunPanel script={toRun} onClose={close} />
      <ImportLibraryDialog open={route.importOpen} onClose={close} />
    </>
  )
}
