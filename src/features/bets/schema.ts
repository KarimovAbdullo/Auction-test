import { z } from 'zod'
import { translations } from '../../i18n/translations'
import type { Language } from '../../i18n/types'

export interface CreateSetBetSchemaOptions {
  min?: number | null
  max?: number | null
  step?: number | null
  language?: Language
}

const STEP_TOLERANCE = 1e-6

export function createSetBetSchema({ min, max, step, language = 'en' }: CreateSetBetSchemaOptions) {
  const messages = translations[language].validation

  return z
    .object({
      price: z.number(messages.priceRequired).gt(0, messages.priceGtZero),
    })
    .superRefine((values, ctx) => {
      const { price } = values

      if (typeof min === 'number' && price < min) {
        ctx.addIssue({
          code: 'custom',
          path: ['price'],
          message: messages.priceMin.replace('{min}', String(min)),
        })
      }

      if (typeof max === 'number' && price > max) {
        ctx.addIssue({
          code: 'custom',
          path: ['price'],
          message: messages.priceMax.replace('{max}', String(max)),
        })
      }

      if (typeof step === 'number' && step > 0) {
        const base = typeof min === 'number' ? min : 0
        const steps = (price - base) / step
        const remainder = Math.abs(steps - Math.round(steps))

        if (remainder > STEP_TOLERANCE) {
          const message =
            typeof min === 'number'
              ? messages.priceStepWithMin.replace('{step}', String(step)).replace('{min}', String(min))
              : messages.priceStep.replace('{step}', String(step))
          ctx.addIssue({
            code: 'custom',
            path: ['price'],
            message,
          })
        }
      }
    })
}

export type SetBetFormValues = z.infer<ReturnType<typeof createSetBetSchema>>
