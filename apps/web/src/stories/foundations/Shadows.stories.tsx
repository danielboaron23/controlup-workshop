import type { Meta, StoryObj } from '@storybook/react-vite'
import { Code, Page, Row, Section } from '../story-ui'
import { cssVar, type Token, tokens } from './tokens'

const shadows = tokens.shadow.tokens as Token[]
/** The elevation shadows hold a whole box-shadow. The rest are the colors they are built from. */
const isElevation = (token: Token) => typeof token.value !== 'string' || !/^(#|rgb|\{)/.test(token.value)

function Shadows() {
  return (
    <Page title="Shadows" lead="Elevation, from a card resting on the page to a dialog above it. Use the named shadow for the kind of surface you are building.">
      <Section title="Elevation">
        <Row>
          {shadows.filter(isElevation).map((token) => (
            <div className="sb-stack" key={token.name} title={token.usage}>
              <div className="sb-tile" style={{ boxShadow: cssVar(token.name), borderRadius: 'var(--border-radius-300)', margin: 'var(--spacing-space-400)' }} />
              <Code>--{token.name}</Code>
            </div>
          ))}
        </Row>
      </Section>
      <Section title="Shadow colors" note="The transparent blacks and whites the shadows above are made of.">
        <div className="sb-swatches">
          {shadows
            .filter((token) => !isElevation(token))
            .map((token) => (
              <div className="sb-card sb-swatch" key={token.name}>
                <div className="sb-swatch-color">
                  <span style={{ background: cssVar(token.name) }} />
                </div>
                <div className="sb-swatch-text">
                  <span className="sb-swatch-name">--{token.name}</span>
                  <Code>{String(token.value)}</Code>
                </div>
              </div>
            ))}
        </div>
      </Section>
    </Page>
  )
}

const meta = { title: 'Foundations/Shadows' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <Shadows /> }
