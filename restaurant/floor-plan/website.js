// What this page says to customers. Loads after designs.js and before app.js.
// The plan itself lives in data.js, designs.js, scene.js, tex.js and app.js.
{
const P = PLACE, id = i => P.designs.find(d => d.id === i);

P.thumbs = 'thumbs';
for (const p of P.photos) p[5] = p[5].replace(/'/g, '’');
P.text = {
  kitchen: ['Kitchen'],
  seats: 'seats shown',
  model: ['Marko’s Restaurant', 'Drag to turn, scroll or pinch to zoom, right-drag to slide.'],
  plan: ['The whole floor', 'Sizes are approximate. Talk to us and we’ll confirm the details for your event.'],
};

// Wording for guests rather than for the team that sets the rooms up
const say = (d, intro, zones = {}) => {
  if (intro) d.intro = intro;
  for (const l of d.layouts) for (const z of l.zones) if (zones[z.n]) z.t = zones[z.n];
};
say(id('staff-party'), 'One room for your team, while the rest of the restaurant stays open to guests.');
say(id('whole-place-party'), 'The whole restaurant for one night. Drinks at the front, dinner in the middle, music and games at the back.', {
  Buffet: 'Guests serve themselves from both sides, so nobody waits long.',
});
say(id('hotpot'), 'Guests choose a broth, fill a tray at the fridges and cook at the table. Marko’s Zaab Hot Pot is coming soon.', {
  'Fridge market': 'Five fridges and a vegetable island, all in one place.',
  'Main tables': 'Tables for four, with one pot each.',
  'Group room': 'Longer tables for bigger groups, behind glass doors.',
});

const mail = 'mailto:arthawut.l@australian.co.th?subject=';
P.onDesign = d => {
  document.getElementById('ask').href = mail + encodeURIComponent('Function Room Enquiry: ' + d.name);
};
}
