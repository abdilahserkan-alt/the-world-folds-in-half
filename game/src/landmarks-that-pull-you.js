// Nine landmarks that pull you forward across the fold.
export const LANDMARKS = [
  { id: 'village', name: 'Petal Village', x: 62, z: -88, icon: '⌂', blurb: 'spring-side home' },
  { id: 'lighthouse', name: 'Seam Lighthouse', x: -8, z: -6, icon: '♜', blurb: 'it shines both ways' },
  { id: 'windmill', name: 'Amber Windmill', x: 96, z: 74, icon: '✳', blurb: 'grinds fallen leaves' },
  { id: 'arch', name: 'The Fold Arch', x: 0, z: 2, icon: '∩', blurb: 'walk through, change season' },
  { id: 'bridge', name: 'Root Bridge', x: -58, z: -30, icon: '≋', blurb: 'over the cold river' },
  { id: 'crystal', name: 'First Frost Crystal', x: -118, z: 112, icon: '◆', blurb: 'autumn dreaming of winter' },
  { id: 'tower', name: 'Cartographer Tower', x: 132, z: -122, icon: '♖', blurb: 'maps of a flat world' },
  { id: 'grove', name: 'Blossom Grove', x: -96, z: -128, icon: '❀', blurb: 'spring at its loudest' },
  { id: 'gate', name: 'North Gate', x: 24, z: 158, icon: '⛩', blurb: 'the far edge of autumn' },
];
export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);
