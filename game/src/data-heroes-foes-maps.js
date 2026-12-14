// GLAZEBOUND data: five named heroes vs the dragon brood, three maps that end.
export const HEROES = [
  { key:'pounder', name:'Pella Pounder', short:'Pella', role:'Hammer knight · slam + shove', hp:34, atk:9, move:4, range:[1,1], speed:16,
    color:'#e2725b', dark:'#9c3d2e', accent:'#ffd166', ability:'Kiln Slam', abilityText:'Hit + shove 1 tile. Crush +4 into wall, pine or water.' },
  { key:'archer', name:'Suri Skybow', short:'Suri', role:'Hooded archer · long shot', hp:24, atk:8, move:4, range:[2,3], speed:15,
    color:'#7fb069', dark:'#3f6b35', accent:'#f4f1de', ability:'Piercing Shot', abilityText:'Range 2-4, ignores pine cover, +2 from high ground.' },
  { key:'splasher', name:'Miro Splash', short:'Miro', role:'Wave mage · wet combos', hp:27, atk:7, move:4, range:[1,2], speed:14,
    color:'#4ea8de', dark:'#2563a8', accent:'#caf0f8', ability:'Glaze Splash', abilityText:'3x3 splash: 3 dmg and WET. Wet foes take +2 from every hit.' },
  { key:'terra', name:'Oru Terra', short:'Oru', role:'Stone druid · raise / sink', hp:30, atk:7, move:3, range:[1,2], speed:12,
    color:'#bc8a5f', dark:'#7f5539', accent:'#ffe6a7', ability:'Raise / Sink', abilityText:'Raise a tile to high ground, or sink it: foes there are STUCK.' },
  { key:'mender', name:'Nia Mend', short:'Nia', role:'Kiln healer · heal + harden', hp:26, atk:6, move:4, range:[1,2], speed:11,
    color:'#f2a7c3', dark:'#b04a72', accent:'#fff0f5', ability:'Kiln Mend', abilityText:'Heal an ally 12 and make them HARD (-2 damage taken).' },
];
export const FOES = {
  raider:{ name:'Ember Drake', short:'Drake', hp:18, atk:6, move:3, range:[1,1], speed:6, color:'#d84315', dark:'#7f1d0d', accent:'#ffcc80' },
  spitter:{ name:'Venom Wyvern', short:'Wyvern', hp:14, atk:6, move:3, range:[2,3], speed:8, color:'#7e57c2', dark:'#4527a0', accent:'#b9f6ca' },
  brute:{ name:'Stone Dragon', short:'Stone', hp:34, atk:9, move:2, range:[1,1], speed:4, color:'#607d8b', dark:'#37474f', accent:'#ffe0b2' },
  wisp:{ name:'Flame Whelp', short:'Whelp', hp:12, atk:7, move:5, range:[1,2], speed:11, color:'#fb8c00', dark:'#bf360c', accent:'#fff3e0' },
  boss:{ name:'Glaze Tyrant Dragon', short:'Tyrant', hp:52, atk:11, move:2, range:[1,2], speed:5, color:'#ab47bc', dark:'#4a148c', accent:'#f8bbd0' },
};
export const MAPS = [
  { name:'Chapter 1 · Ford of Reeds', objective:'Drive the dragons from the bridge — dodge the red telegraphs!',
    rows:[
      '....TT....',
      '..T....^...',
      '....~~....',
      '.^..~~..T.',
      '....~~....',
      '..T.~~.^..',
      '....~~....',
      '.^....TT..',
    ],
    heroes:[[3,3],[1,5],[3,6],[3,1],[0,2]],
    foes:[['raider',4,3],['raider',6,5],['spitter',7,3],['wisp',6,6],['raider',8,4],['spitter',9,2]] },
  { name:'Chapter 2 · Kiln Steps', objective:'Hold the kiln steps — shove dragons into the river!',
    rows:[
      '..^....TT..',
      '.^^..T....',
      '....~~..^.',
      '.T..~~....',
      '....~~.T..',
      '..^..~~...',
      '.^^...~~T.',
      '....T.....',
    ],
    heroes:[[3,3],[1,5],[3,6],[3,1],[0,2]],
    foes:[['brute',5,3],['raider',6,5],['spitter',7,4],['wisp',6,2],['raider',8,6],['spitter',9,5],['wisp',4,6]] },
  { name:'Chapter 3 · The Glaze Tyrant', objective:'Slay the Tyrant Dragon before the kiln fires!',
    rows:[
      '...TT.....',
      '.^....^^..',
      '....~~....',
      '..T.~~.^..',
      '....~~....',
      '.^..~~..T.',
      '....~~....',
      '..TT....^.',
    ],
    heroes:[[3,3],[1,5],[3,6],[3,1],[0,2]],
    foes:[['boss',8,4],['brute',6,3],['spitter',9,2],['wisp',6,6],['raider',5,5],['spitter',8,6]] },
];
export const BOONS = [
  { key:'atk', name:'Hot Glaze', text:'All heroes +2 attack for the rest of the campaign.' },
  { key:'hp', name:'Dragonhide', text:'All heroes +8 max HP and heal 8 now.' },
  { key:'cd', name:'Quick Hands', text:'Abilities recharge 1 round faster.' },
];
export const TERRAIN = {
  '.':{ name:'Meadow', text:'Open flower meadow.' },
  '~':{ name:'River ford', text:'Wet ground: units here count as WET. Crush foes in!' },
  'T':{ name:'Pine', text:'Cover: -2 damage taken. Blocks shoves (crush!).' },
  '^':{ name:'Kiln step', text:'High ground: +2 attack, +1 range for Suri.' },
  '#':{ name:'Cliff', text:'Impassable.' },
};
