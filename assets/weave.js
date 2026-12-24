// The one place where weaves are defined.
// Ends (e) count from left to right, picks (p) from bottom to top, both from 0.
// up(e, p) is true when the warp end lies on top of the weft.
export const mod = (n, m) => ((n % m) + m) % m;

export const WEAVES = [
  { id: 'denim', name: '3/1 twill', repeat: 4, up: (e, p) => mod(e - p, 4) !== 0,
    note: 'The denim weave. Each end passes over three picks and under one, so the indigo warp covers the face.' },
  { id: 'plain', name: 'Plain 1/1', repeat: 2, up: (e, p) => mod(e + p, 2) === 0,
    note: 'Each end passes over one pick and under the next.' },
  { id: 'twill22', name: '2/2 twill', repeat: 4, up: (e, p) => mod(e - p, 4) < 2,
    note: 'Each end passes over two picks and under two. The Z line moves one end to the right on every pick.' },
  { id: 'satin5', name: '5-end satin', repeat: 5, up: (e, p) => mod(e - 2 * p, 5) !== 0,
    note: 'Warp satin with a move of 2. Each end passes over four picks and under one, and the binding points never touch.' },
  { id: 'matt22', name: '2/2 matt', repeat: 4, up: (e, p) => mod(Math.floor(e / 2) + Math.floor(p / 2), 2) === 0,
    note: 'Plain weave with two ends and two picks working together.' },
];
