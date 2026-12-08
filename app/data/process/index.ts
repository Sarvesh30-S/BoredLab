import type { ProjectProcess } from './types'
import { ECLIPSE_SOLAIRE_PROCESS } from './eclipse-solaire'

export type { ProjectProcess } from './types'

const PROCESS_BY_SLUG: Record<string, ProjectProcess> = {
  'eclipse-solaire': ECLIPSE_SOLAIRE_PROCESS,
}

/** Pre-production process content for a case study, when the project has it. */
export function getProjectProcess(slug: string): ProjectProcess | undefined {
  return PROCESS_BY_SLUG[slug]
}
