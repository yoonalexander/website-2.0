import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('App', () => {
  it('renders the primary portfolio sections and call-to-action links', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        name: /Designing reliable products with engineering precision and modern web craftsmanship/i,
      }),
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /View Projects/i })).toHaveAttribute('href', '#projects')
    expect(screen.getByRole('link', { name: /Contact Me/i })).toHaveAttribute('href', '#contact')

    expect(screen.getByRole('heading', { name: /Selected work/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Professional journey/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Let’s build something exceptional/i })).toBeInTheDocument()
  })
})
