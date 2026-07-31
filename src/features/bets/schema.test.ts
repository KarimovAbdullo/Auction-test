import { describe, expect, it } from 'vitest'
import { createSetBetSchema } from './schema'

function messagesFor(result: { success: false; error: { issues: { message: string }[] } }): string[] {
  return result.error.issues.map((issue) => issue.message)
}

describe('createSetBetSchema', () => {
  it('requires price to be present', () => {
    const schema = createSetBetSchema({})
    const result = schema.safeParse({})

    expect(result.success).toBe(false)
  })

  it('rejects a price of 0 or below', () => {
    const schema = createSetBetSchema({})

    expect(schema.safeParse({ price: 0 }).success).toBe(false)
    expect(schema.safeParse({ price: -100 }).success).toBe(false)
  })

  it('accepts any positive price when no min/max/step are given', () => {
    const schema = createSetBetSchema({})
    expect(schema.safeParse({ price: 15000 }).success).toBe(true)
  })

  describe('min validation', () => {
    const schema = createSetBetSchema({ min: 20000 })

    it('rejects a price below the minimum', () => {
      const result = schema.safeParse({ price: 19999 })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(messagesFor(result)).toContain('Price must be at least 20000.')
      }
    })

    it('accepts a price at or above the minimum', () => {
      expect(schema.safeParse({ price: 20000 }).success).toBe(true)
      expect(schema.safeParse({ price: 25000 }).success).toBe(true)
    })
  })

  describe('max validation', () => {
    const schema = createSetBetSchema({ max: 35000 })

    it('rejects a price above the maximum', () => {
      const result = schema.safeParse({ price: 35001 })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(messagesFor(result)).toContain('Price must be at most 35000.')
      }
    })

    it('accepts a price at or below the maximum', () => {
      expect(schema.safeParse({ price: 35000 }).success).toBe(true)
      expect(schema.safeParse({ price: 30000 }).success).toBe(true)
    })
  })

  describe('step validation', () => {
    const schema = createSetBetSchema({ min: 20000, step: 500 })

    it('rejects a price not aligned to the step from min', () => {
      const result = schema.safeParse({ price: 20250 })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(messagesFor(result)).toContain('Price must be in increments of 500 from 20000.')
      }
    })

    it('accepts a price aligned to the step from min', () => {
      expect(schema.safeParse({ price: 20500 }).success).toBe(true)
      expect(schema.safeParse({ price: 21000 }).success).toBe(true)
    })

    it('tolerates floating-point rounding error in the step calculation', () => {
      const floatSchema = createSetBetSchema({ min: 16666.67, step: 416.67 })
      // 16666.67 + 3 * 416.67 = 17916.68, which does not land on an exact
      // binary-float multiple of 416.67 due to IEEE 754 rounding.
      const price = 16666.67 + 3 * 416.67
      expect(floatSchema.safeParse({ price }).success).toBe(true)
    })
  })

  it('accepts a price that satisfies min, max, and step together', () => {
    const schema = createSetBetSchema({ min: 20000, max: 35000, step: 500 })
    expect(schema.safeParse({ price: 27500 }).success).toBe(true)
  })

  it('reports every violated rule at once', () => {
    const schema = createSetBetSchema({ min: 20000, max: 35000, step: 500 })
    const result = schema.safeParse({ price: 19750 })

    expect(result.success).toBe(false)
    if (!result.success) {
      const messages = messagesFor(result)
      expect(messages).toContain('Price must be at least 20000.')
      expect(messages).toContain('Price must be in increments of 500 from 20000.')
    }
  })
})
