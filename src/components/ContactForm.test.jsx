import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ContactForm from './ContactForm'

describe('ContactForm', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows validation errors for invalid required fields', async () => {
    const user = userEvent.setup()

    render(<ContactForm />)

    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(
      await screen.findByText('Name must be at least 2 characters'),
    ).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(
      screen.getByText('Message must be at least 10 characters'),
    ).toBeInTheDocument()
  })

  it('rejects files larger than 5MB', async () => {
    const user = userEvent.setup()

    render(<ContactForm />)

    await user.type(screen.getByLabelText('Name'), 'Cheryl')
    await user.type(screen.getByLabelText('Email'), 'cheryl@example.com')
    await user.type(screen.getByLabelText('Message'), 'This message is long enough.')

    const largeFile = new File(['x'], 'large.pdf', { type: 'application/pdf' })
    Object.defineProperty(largeFile, 'size', { value: 6 * 1024 * 1024 })

    await user.upload(screen.getByLabelText('Attachment'), largeFile)
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(await screen.findByText('File must be 5MB or smaller')).toBeInTheDocument()
  })

  it('submits valid form data and shows success message', async () => {
    const user = userEvent.setup()

    render(<ContactForm />)

    await user.type(screen.getByLabelText('Name'), 'Cheryl')
    await user.type(screen.getByLabelText('Email'), 'cheryl@example.com')
    await user.type(screen.getByLabelText('Message'), 'This message is long enough.')

    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' })
    await user.upload(screen.getByLabelText('Attachment'), file)
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(
      await screen.findByText('Thanks, your message was sent.'),
    ).toBeInTheDocument()

    await waitFor(() => {
      expect(console.log).toHaveBeenCalledWith('Uploaded filename:', 'resume.pdf')
    })
  })
})