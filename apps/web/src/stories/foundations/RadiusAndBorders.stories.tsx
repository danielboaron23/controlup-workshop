import type { Meta, StoryObj } from '@storybook/react-vite'
import { useTheme } from '../../shell/theme'
import { Code, Page, Row, Section } from '../story-ui'
import { cssVar, type Token, tokens, valueIn } from './tokens'

function RadiusAndBorders() {
  const theme = useTheme()
  return (
    <Page title="Radius and borders" lead="Corner radius and line width. Buttons, inputs and cards use 8px (--border-radius-300); larger surfaces use 10px to 16px.">
      <Section title="Corner radius">
        <Row>
          {(tokens.radius.tokens as Token[]).map((token) => (
            <div className="sb-stack" key={token.name}>
              <div className="sb-card sb-tile" style={{ borderRadius: cssVar(token.name) }} />
              <Code>--{token.name}</Code>
              <span className="sb-label">{String(token.value)}</span>
            </div>
          ))}
        </Row>
      </Section>
      <Section title="Border width" note="The usual line is 1px (--border-width-100). The fractional steps are for icon strokes. The named ones (raised, overlay…) give a surface an outline in dark themes, where shadows do not read.">
        <Row>
          {(tokens.borderWidth.tokens as Token[]).map((token) => (
            <div className="sb-stack" key={token.name}>
              <div
                className="sb-tile"
                style={{ border: `${cssVar(token.name)} solid var(--color-border-standard-primary)`, borderRadius: 'var(--border-radius-300)' }}
              />
              <Code>--{token.name}</Code>
              <span className="sb-label">{valueIn(token, theme)}</span>
            </div>
          ))}
        </Row>
      </Section>
    </Page>
  )
}

const meta = { title: 'Foundations/Radius and borders' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <RadiusAndBorders /> }
