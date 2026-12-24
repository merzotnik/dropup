// Snowflake maths, kept apart from the canvas so it can be tested
export const flakeCount = (width) => Math.min(90, Math.round(width / 18));

const between = (min, max) => min + Math.random() * (max - min);

export function createFlakes(count, width, height) {
  return Array.from({ length: count }, () => ({
    x: between(0, width),
    y: between(0, height),
    size: between(1.5, 6),
    speed: between(25, 70), // pixels per second
    drift: between(6, 22), // sideways sway, pixels per second
    phase: between(0, Math.PI * 2),
  }));
}

export function moveFlake(flake, seconds, width, height) {
  const phase = flake.phase + seconds;
  const y = flake.y + flake.speed * seconds;
  if (y > height + flake.size) return { ...flake, phase, y: -flake.size, x: between(0, width) };
  return { ...flake, phase, y, x: flake.x + Math.sin(phase) * flake.drift * seconds };
}
