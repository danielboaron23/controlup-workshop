// The top of a page: breadcrumb (with a switcher to sibling pages), title, and tabs.
import type { PageInfo } from '@controlup/data'
import { Breadcrumbs, Icons, Menu, PulseTabs } from '@cu/ui-kit'

export function PageHeader({
  page,
  tab,
  onTabChange,
  onPageChange,
}: {
  page: PageInfo
  tab: string
  onTabChange: (tab: string) => void
  onPageChange: (pageId: string) => void
}) {
  return (
    <>
      {!page.standalone && (
        <div className="breadcrumbs">
          <Breadcrumbs.Root aria-label="Breadcrumb">
            <Breadcrumbs.Item>{page.group}</Breadcrumbs.Item>
            <Breadcrumbs.Separator />
            <Breadcrumbs.Item current>{page.label}</Breadcrumbs.Item>
          </Breadcrumbs.Root>
          {page.siblings.length > 1 && (
            <Menu.Root>
              <Menu.IconButtonTrigger aria-label="Switch page" icon={Icons.ChevronDown} size="tiny" variant="standard-ghost" />
              <Menu.Popover placement="bottom-start">
                <Menu.List aria-label="Pages in this section">
                  {page.siblings.map((sibling) => (
                    <Menu.Item
                      key={sibling.id}
                      id={sibling.id}
                      label={sibling.label}
                      onClick={() => onPageChange(sibling.id)}
                      suffixIcon={sibling.id === page.id ? Icons.Check : undefined}
                    />
                  ))}
                </Menu.List>
              </Menu.Popover>
            </Menu.Root>
          )}
        </div>
      )}
      <div className="title-block">
        <div className="title-row">
          <h1 className="page-title">{page.label}</h1>
        </div>
      </div>
      <div className="tabs-row">
        {page.tabs.length > 0 && (
          <div className="tabs-scroll">
            <PulseTabs.Root value={tab} onValueChange={onTabChange}>
              <PulseTabs.List>
                {page.tabs.map((label) => (
                  <PulseTabs.Tab key={label} value={label}>
                    {label}
                  </PulseTabs.Tab>
                ))}
              </PulseTabs.List>
            </PulseTabs.Root>
          </div>
        )}
      </div>
    </>
  )
}
