import { t, type TranslationKey } from '../i18n'
import type { LevelId } from '../levels'

type LevelField =
  | 'title'
  | 'summary'
  | 'story'
  | 'concept'
  | 'analogy'
  | 'task'
  | 'hint1'
  | 'hint2'
  | 'learned'
  | 'real'
  | 'realCode'

/** A level's own text; every level must have every field (checked by the types). */
export const levelText = (id: LevelId, field: LevelField) =>
  t(`levels.${id}.${field}` satisfies TranslationKey)
