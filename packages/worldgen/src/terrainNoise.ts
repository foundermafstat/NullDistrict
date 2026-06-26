export const hashString = (value: string) => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export const hashNoise = (seed: string, x: number, y: number) => {
  let h = hashString(`${seed}:${x}:${y}`);
  h ^= h << 13;
  h ^= h >>> 17;
  h ^= h << 5;
  return ((h >>> 0) % 10000) / 10000;
};

const fade = (value: number) => value * value * (3 - 2 * value);

const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;

export const valueNoise = (seed: string, x: number, y: number, scale: number) => {
  const scaledX = x / scale;
  const scaledY = y / scale;
  const minX = Math.floor(scaledX);
  const minY = Math.floor(scaledY);
  const localX = fade(scaledX - minX);
  const localY = fade(scaledY - minY);

  const top = lerp(hashNoise(seed, minX, minY), hashNoise(seed, minX + 1, minY), localX);
  const bottom = lerp(hashNoise(seed, minX, minY + 1), hashNoise(seed, minX + 1, minY + 1), localX);
  return lerp(top, bottom, localY);
};

export const fractalNoise = (seed: string, x: number, y: number, scale: number, octaves = 4) => {
  let value = 0;
  let amplitude = 1;
  let totalAmplitude = 0;
  let frequency = 1;

  for (let octave = 0; octave < octaves; octave += 1) {
    value += valueNoise(`${seed}:${octave}`, x * frequency, y * frequency, scale) * amplitude;
    totalAmplitude += amplitude;
    amplitude *= 0.52;
    frequency *= 2;
  }

  return value / totalAmplitude;
};

export const createRandom = (seed: string) => {
  let state = hashString(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 100000) / 100000;
  };
};
