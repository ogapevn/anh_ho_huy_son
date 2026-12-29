import { defaultContent } from './managed-content'
import type { ManagedContent } from './managed-schema'
export type HeroCategoryId = 'decorative' | 'stone' | 'sports'
export type HeroSlide = ManagedContent['hero']['slides'][number]
export type HeroCategory = ManagedContent['hero']['categories'][HeroCategoryId]
export const heroCategories = defaultContent.hero.categories
export const heroSlides = defaultContent.hero.slides
