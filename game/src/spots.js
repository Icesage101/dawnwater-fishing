// Three fishing spots, the day's clock, and Mara's tackle cart.
export const SPOTS = [
  { name:'Reed Shelf', blurb:'Shallow, kind, busy at dawn. Perch and tench patrol the reeds.',
    sky:['#f7c98b','#f2e3b8'], hill:'#5b7a52', water:['#3d8fa8','#1d5a74'], accent:'#8fe3c0' },
  { name:'Sunken Chapel', blurb:'A drowned bell tower. Trout at first light, pike by day, ghost koi at dusk.',
    sky:['#a8c8e0','#e8e0c0'], hill:'#4a6b5e', water:['#2e7a96','#173f5c'], accent:'#ffd76a' },
  { name:'Blackwater Deep', blurb:'Cold and dark. Catfish, lantern eels, and the Old Sturgeon at dawn.',
    sky:['#5a6b96','#c4a87a'], hill:'#33475e', water:['#1d4a66','#0c2438'], accent:'#8fb6e8' },
];

export const GEAR = [
  { id:'rod2', name:'Split-Cane Rod', cost:60, desc:'+25% cast distance, gentler tension spikes.' },
  { id:'line2', name:'Braided Line', cost:45, desc:'Line breaks far less often on surges.' },
  { id:'lure2', name:'Mara\u2019s Glow Lure', cost:80, desc:'Rarer species bite, especially after dark.' },
  { id:'creel2', name:'Wicker Creel', cost:35, desc:'Kept fish sell for +20% at the ledger.' },
  { id:'boots', name:'Waders of Patience', cost:50, desc:'Bites come sooner; the bobber dips clearer.' },
];

export function clockLabel(hourFloat) {
  const h = Math.floor(hourFloat) % 24, m = Math.floor((hourFloat % 1) * 60);
  const phase = h < 5 ? 'Night' : h < 8 ? 'Dawn' : h < 12 ? 'Morning' :
    h < 16 ? 'Midday' : h < 19 ? 'Afternoon' : h < 21 ? 'Dusk' : 'Night';
  return `${phase} · ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
}

export const QUESTS = [
  { text:'land 3 fish', test:s => s.caught >= 3, reward:25 },
  { text:'land a fish over 2 kg', test:s => s.bestKg >= 2, reward:40 },
  { text:'catch 3 different species', test:s => s.speciesSeen.size >= 3, reward:50 },
  { text:'earn ◉ 150 in one day', test:s => s.earnedToday >= 150, reward:70 },
  { text:'land a trophy fish', test:s => s.trophies >= 1, reward:90 },
];
