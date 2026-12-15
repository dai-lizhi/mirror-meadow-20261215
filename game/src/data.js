// Level definitions for Mirror Meadow.
// Each difference is a circle in panel space (560 x 320). The scene
// painters in scenes.js read the same ids to alter the right-hand picture,
// so a marker, a hint and a click target always agree.
export const PANEL_W = 560;
export const PANEL_H = 320;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    sub: 'Level 1 · the fishing quay at first light',
    time: 150,
    hints: 3,
    diffs: [
      { id: 'sun', x: 478, y: 54, r: 34, label: 'the sun changed colour' },
      { id: 'cloud', x: 148, y: 46, r: 34, label: 'a cloud drifted away' },
      { id: 'birds', x: 262, y: 74, r: 30, label: 'one gull is missing' },
      { id: 'lighthouse', x: 76, y: 152, r: 30, label: 'the lighthouse stripe' },
      { id: 'roof', x: 198, y: 166, r: 32, label: 'a cottage roof' },
      { id: 'sail', x: 316, y: 198, r: 36, label: 'the big sail' },
      { id: 'window', x: 438, y: 182, r: 28, label: 'a lit window went dark' },
      { id: 'buoy', x: 508, y: 274, r: 28, label: 'the harbour buoy' },
    ],
  },
  {
    id: 'garden',
    name: 'Paper Garden',
    sub: 'Level 2 · koi pond, pagoda and cherry blossom',
    time: 160,
    hints: 3,
    diffs: [
      { id: 'lantern', x: 66, y: 118, r: 30, label: 'the stone lantern glows differently' },
      { id: 'pagoda', x: 132, y: 142, r: 30, label: 'the pagoda window' },
      { id: 'blossom', x: 452, y: 76, r: 38, label: 'the blossom turned white' },
      { id: 'butterfly', x: 352, y: 108, r: 28, label: 'a butterfly vanished' },
      { id: 'bamboo', x: 522, y: 186, r: 30, label: 'a bamboo shoot grew' },
      { id: 'stone', x: 214, y: 248, r: 30, label: 'a stepping stone moved' },
      { id: 'koi', x: 316, y: 268, r: 34, label: 'the orange koi' },
      { id: 'tulips', x: 128, y: 292, r: 32, label: 'the tulips changed colour' },
      { id: 'frog', x: 486, y: 284, r: 30, label: 'the frog lost its hat' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    sub: 'Level 3 · lanterns, stalls and string lights',
    time: 170,
    hints: 3,
    diffs: [
      { id: 'moon', x: 502, y: 46, r: 30, label: 'the moon changed phase' },
      { id: 'balloon', x: 80, y: 90, r: 32, label: 'a balloon popped' },
      { id: 'banner', x: 222, y: 92, r: 30, label: 'a bunting flag is gone' },
      { id: 'bulb', x: 338, y: 74, r: 28, label: 'one string light went out' },
      { id: 'awning', x: 282, y: 138, r: 38, label: 'the stall awning' },
      { id: 'sign', x: 414, y: 120, r: 30, label: 'the hanging sign' },
      { id: 'umbrella', x: 118, y: 208, r: 32, label: 'the parasol' },
      { id: 'fruit', x: 188, y: 280, r: 32, label: 'the fruit crate' },
      { id: 'cat', x: 458, y: 240, r: 30, label: 'the market cat' },
      { id: 'jar', x: 524, y: 192, r: 28, label: 'the glowing jar' },
    ],
  },
  {
    id: 'aurora',
    name: 'Aurora Observatory',
    sub: 'Level 4 · snow, a telescope and northern lights',
    time: 180,
    hints: 2,
    diffs: [
      { id: 'moon', x: 68, y: 50, r: 30, label: 'the moon changed phase' },
      { id: 'star', x: 214, y: 68, r: 28, label: 'a bright star is missing' },
      { id: 'aurora', x: 356, y: 50, r: 40, label: 'the aurora shifted colour' },
      { id: 'dome', x: 398, y: 112, r: 32, label: 'the observatory dome light' },
      { id: 'scope', x: 330, y: 182, r: 34, label: 'the telescope tube' },
      { id: 'window', x: 176, y: 208, r: 28, label: 'the cabin window' },
      { id: 'pine', x: 492, y: 156, r: 32, label: 'the pine-top star' },
      { id: 'snowman', x: 104, y: 242, r: 32, label: 'the snowman hat' },
      { id: 'sled', x: 282, y: 290, r: 34, label: 'the gift on the sled' },
      { id: 'fox', x: 498, y: 290, r: 30, label: 'the snow fox scarf' },
    ],
  },
];

export const gradeFor = (score, mistakes, hintsUsed) => {
  if (mistakes === 0 && hintsUsed === 0) return 'S · Eagle Eye';
  if (score >= 4200) return 'A · Sharp Spotter';
  if (score >= 3200) return 'B · Keen Observer';
  if (score >= 2200) return 'C · Careful Looker';
  return 'D · Happy Wanderer';
};
