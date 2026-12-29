import { heroCategories, heroSlides } from '../../content/home-hero'

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length
}

// Keep the signed step across scene loops so every product in a range gets a turn.
export function heroStepForIndex(step: number, nextIndex: number) {
  const length = heroSlides.length
  const currentIndex = wrapIndex(step, length)
  const delta = wrapIndex(nextIndex - currentIndex + length / 2, length) - length / 2
  return step + delta
}

export function heroBucketAtStep(step: number) {
  const index = wrapIndex(step, heroSlides.length)
  const cycle = Math.floor(step / heroSlides.length)
  const categoryId = heroSlides[index].category
  const categorySlides = heroSlides.filter((slide) => slide.category === categoryId)
  const position = categorySlides.indexOf(heroSlides[index])
  const buckets = heroCategories[categoryId].buckets
  return buckets[wrapIndex(cycle * categorySlides.length + position, buckets.length)]
}
