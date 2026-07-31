import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { ApiError, isValidationProblem, type ValidationProblem } from '../../../api/api-error'
import { Button } from '../../../components/ui/Button.component'
import { Input } from '../../../components/ui/Input.component'
import { useI18n } from '../../../i18n'
import { createSetBetSchema, type SetBetFormValues } from '../schema'
import { useSetBetMutation } from '../hooks/useSetBetMutation'
import styles from './PlaceBetForm.module.css'

export interface PlaceBetFormProps {
  auctionUuid: string
  canSetBet: boolean
  min?: number | null
  max?: number | null
  step?: number | null
}

export function PlaceBetForm({ auctionUuid, canSetBet, min, max, step }: PlaceBetFormProps) {
  const mutation = useSetBetMutation(auctionUuid)
  const { t, language } = useI18n()

  const schema = useMemo(() => createSetBetSchema({ min, max, step, language }), [min, max, step, language])

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SetBetFormValues>({
    resolver: zodResolver(schema),
  })

  const isSubmitDisabled = !canSetBet || mutation.isPending

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(t('bidding.successToast'))
      },
      onError: (error) => {
        if (error instanceof ApiError && isValidationProblem(error.problem)) {
          const validationProblem: ValidationProblem = error.problem
          validationProblem.errors.forEach((validationError) => {
            const fieldName = validationError.field === 'price' ? 'price' : 'root'
            setError(fieldName, { type: 'server', message: validationError.message })
          })
          return
        }

        const message = error instanceof ApiError ? error.problem.message : t('bidding.genericError')
        toast.error(message)
      },
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className={styles.form}>
      {!canSetBet ? (
        <p className={styles.unavailableNotice} role="status">
          {t('detail.cannotBid')}
        </p>
      ) : null}

      <div className={styles.field}>
        <label htmlFor="place-bet-price">{t('bidding.bidPriceLabel')}</label>
        <Input
          id="place-bet-price"
          type="number"
          step="any"
          disabled={isSubmitDisabled}
          aria-invalid={errors.price ? true : undefined}
          aria-describedby={errors.price ? 'place-bet-price-error' : undefined}
          {...register('price', { valueAsNumber: true })}
        />
        {errors.price ? (
          <p id="place-bet-price-error" className={styles.errorText} role="alert">
            {errors.price.message}
          </p>
        ) : null}
        {errors.root ? (
          <p className={styles.errorText} role="alert">
            {errors.root.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" disabled={isSubmitDisabled} className={styles.submitButton}>
        {mutation.isPending ? t('bidding.submitting') : t('bidding.submit')}
      </Button>
    </form>
  )
}
