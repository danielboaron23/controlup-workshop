import type { Meta, StoryObj } from '@storybook/react-vite'
import { Code, Page, Section } from '../story-ui'
import { cssVar, type Token, tokens } from './tokens'

function Spacing() {
  return (
    <Page
      title="Spacing"
      lead={
        <>
          One scale for padding, gaps and sizes. The number is the size in pixels times 25: <Code>--spacing-space-400</Code> is 16px,{' '}
          <Code>--spacing-space-600</Code> is 24px.
        </>
      }
    >
      <Section title="Scale">
        <div>
          {(tokens.spacing.tokens as Token[]).map((token) => (
            <div className="sb-scale-row" key={token.name}>
              <Code>--{token.name}</Code>
              <span className="sb-label">{String(token.value)}</span>
              <div className="sb-scale-bar" style={{ width: cssVar(token.name) }} />
            </div>
          ))}
        </div>
      </Section>
    </Page>
  )
}

const meta = { title: 'Foundations/Spacing' } satisfies Meta
export default meta

export const Scale: StoryObj = { render: () => <Spacing /> }
