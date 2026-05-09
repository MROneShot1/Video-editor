/**
 * Swap providers here. The rest of the app imports from this file.
 *
 * To use ATTOM:
 *   import { AttomCompsProvider } from './attom-provider'
 *   export const compsProvider = new AttomCompsProvider(process.env.ATTOM_API_KEY!)
 *
 * To use Realtor.com RapidAPI:
 *   import { RealtorCompsProvider } from './realtor-provider'
 *   export const compsProvider = new RealtorCompsProvider(process.env.RAPIDAPI_KEY!)
 */

import { MockCompsProvider } from './mock-provider'

export const compsProvider = new MockCompsProvider()

export type { CompsProvider, RawComp, SubjectPropertyInput, CompsSearchOptions } from './interface'
