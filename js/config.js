/* Herbal Healing concept preview: business details in one place.
   Details come from the store's Weedmaps listing (Dec 2026). Confirm before launch. */
window.HH = {
  name: "Herbal Healing",
  phone: "(719) 632-5904",
  phoneHref: "tel:+17196325904",
  address: { street: "408 E Fillmore St", city: "Colorado Springs", state: "CO", zip: "80907" },
  maps: {
    google: "https://www.google.com/maps/search/?api=1&query=Herbal+Healing+408+E+Fillmore+St+Colorado+Springs+CO+80907",
    apple: "https://maps.apple.com/?q=Herbal+Healing&address=408+E+Fillmore+St,+Colorado+Springs,+CO+80907"
  },
  /* Hours in 24h, index 0 = Sunday. Online orders close at 6:45pm. */
  hours: [[9, 19], [9, 19], [9, 19], [9, 19], [9, 19], [9, 19], [9, 19]],
  orderCutoff: "6:45pm",
  timeZone: "America/Denver",
  /* Live menu (Weedmaps). Opens in a new tab in this preview. */
  menuUrl: "https://weedmaps.com/dispensaries/herbal-exotics#menu",
  reviewsUrl: "https://weedmaps.com/dispensaries/herbal-exotics#reviews"
};
