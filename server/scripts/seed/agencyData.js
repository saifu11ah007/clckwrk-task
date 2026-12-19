// Made-up agencies for the demo. Domains end in .example, so none is a real site.
// owner / createdBy / reassignedFrom: seed user keys (saif, sara, hina)
// daysAgo: when it was added. moves: the stages it went through after "found".
// followUpHours: hours from now (negative = in the past), or null for none.
// notes: { by, text, earlier: [older texts, oldest first] }
export const agencyData = [
  // Saif's agencies
  { owner: 'saif', name: 'Saltwater Creative', website: 'saltwater.example', country: 'AU',
    contactName: 'Ella Brooks', contactEmail: 'ella@saltwater.example', daysAgo: 2,
    moves: [], followUpHours: 24 },
  { owner: 'saif', name: 'Harbor Lane Studio', website: 'https://www.harborlane.example', country: 'GB',
    contactName: 'Oliver Grant', contactEmail: 'oliver@harborlane.example', daysAgo: 9,
    moves: ['contacted'], followUpHours: -30,
    notes: [{ by: 'saif', text: 'Sent intro email, waiting for a reply' }] },
  { owner: 'saif', name: 'Copperfield Digital', website: 'copperfield.example', country: 'US',
    contactName: 'Nina Patel', contactEmail: 'nina@copperfield.example', daysAgo: 14,
    moves: ['contacted', 'replied'], followUpHours: -6,
    notes: [
      { by: 'saif', text: 'Nina replied: interested, wants a call next week',
        earlier: ['Nina replied', 'Nina replied: interested'] },
      { by: 'hina', text: 'Good lead, prioritise this one' },
    ] },
  { owner: 'saif', name: 'Tidewater Web Co', website: 'tidewater.example', country: 'CA',
    contactName: 'Liam Foster', contactEmail: null, daysAgo: 20,
    moves: ['contacted', 'replied', 'call'], followUpHours: 72 },
  { owner: 'saif', name: 'Granite Peak Marketing', website: 'granitepeak.example', country: 'DE',
    contactName: 'Jonas Weber', contactEmail: 'jonas@granitepeak.example', daysAgo: 30,
    moves: ['contacted', 'replied', 'call', 'client'], followUpHours: -100,
    notes: [{ by: 'saif', text: 'Signed! Kick-off call booked' }] },
  { owner: 'saif', name: 'Velvet Fox Design', website: 'velvetfox.example', country: 'FR',
    contactName: 'Camille Laurent', contactEmail: 'camille@velvetfox.example', daysAgo: 25,
    moves: ['contacted', 'lost'], followUpHours: -50,
    notes: [{ by: 'saif', text: 'Not taking new partners this year' }] },
  { owner: 'saif', reassignedFrom: 'sara', name: 'Juniper Creative', website: 'junipercreative.example',
    country: 'IE', contactName: 'Aoife Byrne', contactEmail: 'aoife@junipercreative.example',
    daysAgo: 12, moves: ['contacted'], followUpHours: null },

  // Sara's agencies
  { owner: 'sara', name: 'Ironleaf Web', website: 'ironleaf.example', country: 'IN',
    contactName: 'Arjun Mehta', contactEmail: 'arjun@ironleaf.example', daysAgo: 1,
    moves: [], followUpHours: -2 },
  { owner: 'sara', createdBy: 'hina', name: 'Blue Lantern Media', website: 'bluelantern.example',
    country: 'ES', contactName: 'Lucia Romero', contactEmail: 'lucia@bluelantern.example',
    daysAgo: 7, moves: ['contacted'], followUpHours: 48 },
  { owner: 'sara', name: 'Northstar Pixel', website: 'northstarpixel.example', country: 'NL',
    contactName: 'Daan de Vries', contactEmail: 'daan@northstarpixel.example', daysAgo: 16,
    moves: ['contacted', 'replied'], followUpHours: -72,
    notes: [{ by: 'sara', text: 'Asked for case studies' }, { by: 'hina', text: 'Send them the fintech one' }] },
  { owner: 'sara', name: 'Orchard Lane Agency', website: 'orchardlane.example', country: 'SE',
    contactName: 'Freya Lind', contactEmail: 'freya@orchardlane.example', daysAgo: 18,
    moves: ['contacted', 'replied', 'call'], followUpHours: -12 },
  { owner: 'sara', name: 'Paper Crane Studio', website: 'papercrane.example', country: 'JP',
    contactName: 'Yui Tanaka', contactEmail: 'yui@papercrane.example', daysAgo: 40,
    moves: ['contacted', 'replied', 'call', 'client'], followUpHours: null },
  { owner: 'sara', name: 'Driftwood Labs', website: 'driftwood.example', country: 'AE',
    contactName: 'Omar Haddad', contactEmail: null, daysAgo: 35,
    moves: ['contacted', 'replied', 'lost'], followUpHours: null },

  // Hina's own agencies (a lead can own agencies too)
  { owner: 'hina', name: 'Summit Growth Partners', website: 'summitgrowth.example', country: 'PK',
    contactName: 'Bilal Ahmed', contactEmail: 'bilal@summitgrowth.example', daysAgo: 5,
    moves: ['contacted'], followUpHours: -20 },
  { owner: 'hina', name: 'Lighthouse Creative', website: 'lighthousecreative.example', country: 'IT',
    contactName: 'Marco Bianchi', contactEmail: 'marco@lighthousecreative.example', daysAgo: 3,
    moves: [], followUpHours: 12 },
]
