import z from "zod";

export const ActivitySchema = z.object({
  id: z.number(),
  user_id: z.string(),
  activity_date: z.string(),
  title: z.string(),
  category: z.enum(['Work', 'Study', 'Sleep', 'Entertainment', 'Exercise', 'Other']),
  duration_minutes: z.number().int().positive(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Activity = z.infer<typeof ActivitySchema>;

export const CreateActivitySchema = z.object({
  activity_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().min(1).max(100),
  category: z.enum(['Work', 'Study', 'Sleep', 'Entertainment', 'Exercise', 'Other']),
  duration_minutes: z.number().int().min(1).max(1440),
});

export type CreateActivity = z.infer<typeof CreateActivitySchema>;

export const UpdateActivitySchema = z.object({
  title: z.string().min(1).max(100).optional(),
  category: z.enum(['Work', 'Study', 'Sleep', 'Entertainment', 'Exercise', 'Other']).optional(),
  duration_minutes: z.number().int().min(1).max(1440).optional(),
});

export type UpdateActivity = z.infer<typeof UpdateActivitySchema>;
