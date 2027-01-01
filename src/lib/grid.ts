export function boundedGridScale(index: number) {
  const random = Math.sin((index + 1) * 12.9898) * 43758.5453;
  const fraction = random - Math.floor(random);
  return 0.98 + fraction * 0.04;
}
