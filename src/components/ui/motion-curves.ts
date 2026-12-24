// jQuery's "swing", sampled at 1% intervals for CSS/WAAPI linear() easing.
export const swingEasing = `linear(${Array.from({ length: 101 }, (_, step) => (0.5 - Math.cos((Math.PI * step) / 100) / 2).toFixed(6)).join(', ')})`
