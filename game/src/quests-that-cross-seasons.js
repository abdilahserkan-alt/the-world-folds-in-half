// Twelve quests: carry spring north, one seed of story at a time.
// Each quest points at a place; arriving (or gathering) completes it.
export const QUESTS = [
  { title: 'Wake in Petal Village', text: 'Find Elder Mira by the well.', at: [62, -88], r: 12 },
  { title: 'Gather 5 spring seeds', text: 'Glowing seeds dot the south fields.', seeds: 5 },
  { title: 'Cross the Root Bridge', text: 'West, over the cold river.', at: [-58, -30], r: 13 },
  { title: 'Blossom Grove blessing', text: 'Stand under the loudest blossom.', at: [-96, -128], r: 15 },
  { title: 'Climb to the Cartographer', text: 'The tower maps a world before the fold.', at: [132, -122], r: 15 },
  { title: 'Take the hover skiff', text: 'Press E by the skiff in the village.', vehicle: true },
  { title: 'Through the Fold Arch', text: 'North through the arch. Feel the season turn.', at: [0, 14], r: 14 },
  { title: 'Seam Lighthouse, both ways', text: 'Its light answers itself across the seam.', at: [-8, -6], r: 14 },
  { title: 'Amber Windmill delivery', text: 'Bring spring seeds to the leaf-grinder.', at: [96, 74], r: 15 },
  { title: 'Gather 15 seeds in all', text: 'Autumn hides the rest.', seeds: 15 },
  { title: 'First Frost Crystal', text: 'Touch winter before it arrives.', at: [-118, 112], r: 15 },
  { title: 'Open the North Gate', text: 'Plant spring at the far edge of autumn.', at: [24, 158], r: 16 },
];
export const ENDING = 'THE FOLD REMEMBERS — spring planted at the North Gate. The world is still folded, but now both halves are growing. Free-roam: 48 seeds, 9 landmarks, one seam.';
