import type { Meta, StoryObj } from '@storybook/react-vite'
import { Code, Page, Section } from '../story-ui'
import { cssVar, tokens } from './tokens'

function Typography() {
  return (
    <Page
      title="Typography"
      lead={
        <>
          Every text style is one variable. Set it with the <Code>font</Code> property: <Code>font: var(--font-heading-2)</Code>. Headings use Wix Madefor
          Display, body text uses Wix Madefor Text. Body styles come in three weights: thin (400), normal (500) and bold (700).
        </>
      }
    >
      {tokens.type.groups.map((group) => (
        <Section key={group.name} title={group.name}>
          <div>
            {group.styles.map((style) => {
              const name = group.family === 'heading' ? `font-${style.name}` : `font-text-${style.name}`
              return (
                <div className="sb-type-row" key={style.name}>
                  <div className="sb-stack">
                    <Code>--{name}</Code>
                    <span className="sb-label">
                      {style.fontSize} / {style.lineHeight} · {style.fontWeight}
                    </span>
                  </div>
                  <span style={{ font: cssVar(name), letterSpacing: 'letterSpacing' in style ? style.letterSpacing : undefined }}>
                    Run a script on 14 devices
                  </span>
                </div>
              )
            })}
          </div>
        </Section>
      ))}
    </Page>
  )
}

const meta = { title: 'Foundations/Typography' } satisfies Meta
export default meta

export const AllStyles: StoryObj = { name: 'All styles', render: () => <Typography /> }
