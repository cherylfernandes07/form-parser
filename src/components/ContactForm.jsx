import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { contactSchema } from './contactSchema'
import './ContactForm.css'

function ContactForm() {
  const [status, setStatus] = useState('idle')
  const [fileInputKey, setFileInputKey] = useState(0)

  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    register,
    reset,
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      message: '',
      attachment: undefined,
    },
  })
  const { ref: attachmentFieldRef, ...attachmentField } = register('attachment')

  const onSubmit = async (formData) => {
    try {
      setStatus('idle')
      const attachment = formData.attachment?.[0] ?? null
      // Simulate API work so loading and success states are visible.
      await new Promise((resolve) => setTimeout(resolve, 700))
      console.log('Uploaded filename:', attachment?.name ?? null)
      setStatus('success')
      reset()
      setFileInputKey((currentKey) => currentKey + 1)
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Contact Us</h2>

      <label htmlFor="name">Name</label>
      <input id="name" type="text" {...register('name')} />
      {errors.name ? <p className="error-text">{errors.name.message}</p> : null}

      <label htmlFor="email">Email</label>
      <input id="email" type="email" {...register('email')} />
      {errors.email ? <p className="error-text">{errors.email.message}</p> : null}

      <label htmlFor="message">Message</label>
      <textarea id="message" rows={4} {...register('message')} />
      {errors.message ? (
        <p className="error-text">{errors.message.message}</p>
      ) : null}

      <label htmlFor="attachment">Attachment</label>
      <input
        key={fileInputKey}
        id="attachment"
        type="file"
        accept=".pdf,.doc,.docx,image/*"
        {...attachmentField}
        ref={attachmentFieldRef}
      />
      <p className="helper-text">Optional. Upload one file up to 5MB.</p>
      {errors.attachment ? (
        <p className="error-text">{errors.attachment.message}</p>
      ) : null}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending...' : 'Send'}
      </button>

      {status === 'success' ? (
        <p className="success-text">Thanks, your message was sent.</p>
      ) : null}
      {status === 'error' ? (
        <p className="error-text">Something went wrong. Please try again.</p>
      ) : null}
    </form>
  )
}

export default ContactForm
