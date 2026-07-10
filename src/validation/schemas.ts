import { z } from 'zod';

// Mirrors backend/src/validation/schemas.ts — kept in sync manually since
// frontend/backend are separate packages with no shared workspace.

export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  sliitIndex: z.string().min(5, 'SLIIT index is required'),
  faculty: z.string().min(1, 'Faculty is required'),
  batchYear: z.coerce.number().int().min(2000, 'Invalid batch year'),
  contactNumber: z.string().min(9, 'Contact number must be at least 9 digits'),
});

// Zod's z.coerce.number() makes the schema's *input* type differ from its
// *output* type (string|number in, number out). react-hook-form needs both:
// the input shape for defaultValues/register(), the output shape for onSubmit.
export type RegisterFormValues = z.input<typeof registerSchema>;
export type RegisterFormOutput = z.output<typeof registerSchema>;

export const createProjectSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  avenue: z.string().min(1, 'Avenue is required'),
  leads: z.array(z.string()).optional().default([]),
  committeeMembers: z.array(z.string()).optional().default([]),
  budget: z.object({
    estimated: z.coerce.number().min(0).default(0),
    actual: z.coerce.number().min(0).default(0),
  }),
  budgetProposalUrl: z.string().url('Must be a valid link').optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
  targetBeneficiaries: z.string().optional(),
  sponsors: z.array(z.object({
    name: z.string().min(1, 'Sponsor name is required'),
    contactInfo: z.string().min(1, 'Sponsor contact info is required'),
  })).optional().default([]),
  externalLinks: z.array(z.object({
    label: z.string().min(1, 'Link label is required'),
    url: z.string().url('Must be a valid URL'),
  })).optional().default([]),
});

export type CreateProjectFormValues = z.input<typeof createProjectSchema>;
export type CreateProjectFormOutput = z.output<typeof createProjectSchema>;

export const createEventSchema = z.object({
  type: z.enum(['meeting', 'project_session', 'social']),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  linkedProjectId: z.string().optional().or(z.literal('')),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  location: z.string().min(1, 'Location is required'),
  description: z.string().optional(),
  avenue: z.string().optional().or(z.literal('')),
  recurringRule: z.string().optional().or(z.literal('')),
});

export type CreateEventFormValues = z.infer<typeof createEventSchema>;
