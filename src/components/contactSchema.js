import { z } from 'zod'

const maxFileSize = 5 * 1024 * 1024

export const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.email('Enter a valid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  attachment: z
    .any()
    .optional()
    .refine(
      (files) => !files || files.length === 0 || files.length === 1,
      'Please upload only one file',
    )
    .refine(
      (files) => !files || files.length === 0 || files[0].size <= maxFileSize,
      'File must be 5MB or smaller',
    ),
})
