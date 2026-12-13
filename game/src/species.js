// The lake's twelve species: where and when each bites, how it fights,
// what it is worth, and the colours that make it read at a glance.
export const SPECIES = [
  { id:'dace', name:'Silver Dace', spots:[0,1], hours:[5,18], kg:[0.2,0.9], price:9, fight:0.35, body:'#c9d8dd', fin:'#7fa6b5', stripe:'#8fb6c4', shape:'slim', note:'A bright little schooling fish. The herons know them by name.' },
  { id:'perch', name:'Ember Perch', spots:[0], hours:[6,20], kg:[0.4,1.6], price:14, fight:0.5, body:'#d98a3d', fin:'#a83e22', stripe:'#7a3b1e', shape:'deep', note:'Stripes like cooling coals. Fights above its weight at the reeds.' },
  { id:'tench', name:'Mossback Tench', spots:[0,2], hours:[4,10], kg:[0.8,2.8], price:18, fight:0.55, body:'#5f7a3a', fin:'#3d5226', stripe:'#47602c', shape:'deep', note:'Dawn feeder, all muscle and pondweed perfume.' },
  { id:'trout', name:'Glasswater Trout', spots:[1], hours:[5,11], kg:[0.6,2.4], price:26, fight:0.75, body:'#9fc6c9', fin:'#e08a5a', stripe:'#d96a6a', shape:'slim', note:'Only rises where the chapel bell drowned. Jumps when hooked.' },
  { id:'pike', name:'Chapel Pike', spots:[1], hours:[7,19], kg:[1.5,6.5], price:34, fight:0.9, body:'#4d6b4a', fin:'#2e4a30', stripe:'#c9d8a8', shape:'long', note:'An ambush with teeth. Long runs, then a sulk, then another run.' },
  { id:'catfish', name:'Blackwater Catfish', spots:[2], hours:[18,24], kg:[2.5,11], price:42, fight:1.0, body:'#3a3f52', fin:'#23263a', stripe:'#5a6080', shape:'long', note:'Whiskers first, questions later. The deep belongs to it after dark.' },
  { id:'eel', name:'Lantern Eel', spots:[2], hours:[19,24], kg:[0.5,1.8], price:30, fight:0.7, body:'#2e5f5a', fin:'#ffd76a', stripe:'#8fe3c0', shape:'eel', note:'Its flank glows faintly. Old Mara swears it reads the moon.' },
  { id:'carp', name:'King Carp', spots:[0,1,2], hours:[8,17], kg:[1.2,5.5], price:24, fight:0.8, body:'#b08a4a', fin:'#7a5a2a', stripe:'#8a6a35', shape:'deep', note:'Slow, wise, and heavier than your excuses.' },
  { id:'roach', name:'Copper Roach', spots:[0,1], hours:[6,16], kg:[0.3,1.1], price:11, fight:0.4, body:'#c47a4a', fin:'#8a4d22', stripe:'#e0a86a', shape:'slim', note:'Copper scales, quick bite. A fine first fish of the day.' },
  { id:'sturgeon', name:'Old Sturgeon', spots:[2], hours:[5,9], kg:[6,18], price:80, fight:1.25, body:'#6b6f78', fin:'#43464e', stripe:'#9aa0ab', shape:'long', note:'Older than the chapel. Landing one is a story for a decade.' },
  { id:'koi', name:'Ghost Koi', spots:[1], hours:[16,20], kg:[0.9,3.2], price:65, fight:0.85, body:'#f2ead8', fin:'#e8dcc0', stripe:'#e4572e', shape:'deep', note:'White as a held breath, one red seal on its side. Release it for luck.' },
  { id:'minnow', name:'Pond Minnow', spots:[0,1,2], hours:[0,24], kg:[0.05,0.2], price:3, fight:0.18, body:'#a8c4b8', fin:'#6b8f80', stripe:'#7fa695', shape:'slim', note:'Barely a mouthful, but the counter still counts it.' },
];

export function pickSpecies(spot, hour, luck, rand) {
  const pool = SPECIES.filter(s => s.spots.includes(spot) &&
    (hour >= s.hours[0] && hour < s.hours[1] || s.hours[1] === 24 && hour >= s.hours[0]));
  const weighted = [];
  for (const s of pool) {
    const rarity = s.price > 40 ? 1 : s.price > 20 ? 3 : 6;
    for (let i = 0; i < rarity + Math.floor(luck * (s.price / 25)); i++) weighted.push(s);
  }
  return weighted[Math.floor(rand() * weighted.length)] || SPECIES[11];
}

export function rollSize(species, castQuality, rand) {
  const t = Math.min(1, Math.max(0, rand() * 0.75 + castQuality * 0.35 - 0.05));
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * t;
  const cm = Math.round(14 + Math.cbrt(kg) * 26);
  const worth = Math.max(1, Math.round(species.price * (0.55 + t * 0.9)));
  return { kg: Math.round(kg * 10) / 10, cm, worth, trophy: t > 0.86 };
}
