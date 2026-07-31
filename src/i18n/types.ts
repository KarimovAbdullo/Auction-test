export type Language = 'en' | 'ru'

export type TranslationParams = Record<string, string | number>

type DotPath<T, Prefix extends string = ''> = T extends string
  ? Prefix
  : {
      [K in keyof T & string]: DotPath<T[K], `${Prefix}${Prefix extends '' ? '' : '.'}${K}`>
    }[keyof T & string]

export type BuildTranslationKey<T> = DotPath<T>

export type DeepString<T> = T extends string ? string : { [K in keyof T]: DeepString<T[K]> }
