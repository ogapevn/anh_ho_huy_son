import { readFile, writeFile } from 'node:fs/promises'

const reference = JSON.parse(await readFile('docs/home-motion/reference.json', 'utf8'))
const local = JSON.parse(await readFile('docs/home-motion/local.json', 'utf8'))
const comparisons = reference.results.map((source, index) => {
  const target = local.results[index]
  const failures = []
  if (JSON.stringify(source.cards) !== JSON.stringify(target.cards)) failures.push('card-carousel-configuration')
  for (const key of [
    'slidesPerView',
    'spaceBetween',
    'speed',
    'loop',
    'touchRatio',
    'threshold',
    'longSwipesRatio',
    'wrapperEasing',
    'backgroundTransition',
  ]) {
    if (source.configuration[key] !== target.configuration[key])
      failures.push(`configuration.${key}`)
  }
  for (const key of ['delay', 'waitForTransition', 'disableOnInteraction', 'pauseOnMouseEnter']) {
    if (source.configuration.autoplay[key] !== target.configuration.autoplay[key])
      failures.push(`autoplay.${key}`)
  }
  for (const [name, property] of [
    ['track', 'transform'],
    ['incoming', 'transform'],
    ['outgoing', 'transform'],
    ['background', 'background-color'],
  ]) {
    const expected = source.banner.timings.find(
      (item) => item.name === name && item.property === property,
    )
    const actual = target.banner.timings.find(
      (item) => item.name === name && item.property === property,
    )
    if (
      !actual ||
      !expected ||
      actual.duration !== expected.duration ||
      actual.easing !== expected.easing
    )
      failures.push(`timing.${name}.${property}`)
  }
  let maxTrackProgressError = 0,
    maxItemTransformError = 0,
    maxScaleError = 0,
    maxRevealError = 0,
    maxHoverError = 0
  const progress = (frames, frame) =>
    (frame.track.x - frames[0].track.x) / (frames.at(-1).track.x - frames[0].track.x)
  for (const [frameIndex, frame] of source.banner.frames.entries()) {
    const current = target.banner.frames[frameIndex]
    maxTrackProgressError = Math.max(
      maxTrackProgressError,
      Math.abs(progress(source.banner.frames, frame) - progress(target.banner.frames, current)),
    )
    for (const item of ['incoming', 'outgoing']) {
      maxScaleError = Math.max(maxScaleError, Math.abs(frame[item].scale - current[item].scale))
      maxItemTransformError = Math.max(
        maxItemTransformError,
        Math.abs(frame[item].normalizedX - current[item].normalizedX),
      )
    }
    if (frame.background.background !== current.background.background)
      failures.push(`background@${frame.time}`)
  }
  for (const [frameIndex, frame] of source.revealCurve.frames.entries()) {
    const current = target.revealCurve.frames[frameIndex]
    maxRevealError = Math.max(
      maxRevealError,
      Math.abs(frame.y - current.y),
      Math.abs(frame.opacity - current.opacity),
    )
  }
  for (const [frameIndex, frame] of source.productHover.frames.entries())
    maxHoverError = Math.max(
      maxHoverError,
      Math.abs(frame.scale - target.productHover.frames[frameIndex].scale),
    )
  if (JSON.stringify(source.scrollTrigger) !== JSON.stringify(target.scrollTrigger))
    failures.push('scroll-trigger/reverse')
  const errors = {
    maxTrackProgressError,
    maxItemTransformError,
    maxScaleError,
    maxRevealError,
    maxHoverError,
  }
  for (const [name, value] of Object.entries(errors)) if (value > 0.0001) failures.push(name)
  return {
    viewport: source.viewport,
    sampledFrameCount: source.banner.frames.length,
    ...errors,
    failures,
    passed: failures.length === 0,
  }
})
const report = {
  comparedAt: new Date().toISOString(),
  method:
    'Pause real browser CSS transitions and sample fixed currentTime values; normalize distance to retain the supplied content layout. Tolerance 0.0001 for normalized floating-point transforms.',
  comparisons,
  passed: comparisons.every((item) => item.passed),
}
await writeFile('docs/home-motion/comparison.json', JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify(report, null, 2))
if (!report.passed) process.exitCode = 1
