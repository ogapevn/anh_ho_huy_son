import { heroCategories, heroSlides } from '../../content/home-hero'

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length
}

// Keep the signed step across scene loops so every product in a range gets a turn.
export function heroStepForIndex(step: number, nextIndex: number, slides = heroSlides) {
  const length = slides.length
  const currentIndex = wrapIndex(step, length)
  const delta = wrapIndex(nextIndex - currentIndex + length / 2, length) - length / 2
  return step + delta
}

export function heroBucketAtStep(step: number, slides = heroSlides, categories = heroCategories) {
  const index = wrapIndex(step, slides.length)
  const cycle = Math.floor(step / slides.length)
  const categoryId = slides[index].category
  const categorySlides = slides.filter((slide) => slide.category === categoryId)
  const position = categorySlides.indexOf(slides[index])
  const buckets = categories[categoryId].buckets
  return buckets[wrapIndex(cycle * categorySlides.length + position, buckets.length)]
}
