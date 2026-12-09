/**
 * YATHI VANA — editable website content
 * --------------------------------------
 * All wording on the site lives here, so it can be changed without
 * touching any design code. Keep the quotes ' ' around each piece of text.
 *
 * House rules (from the brand brief):
 *  • No bar or lounge — ever.
 *  • No prices, amenities, phone numbers, addresses or availability until confirmed.
 *  • The commercial stalls and EV hub are a future phase — do not list them here.
 */

export const brand = {
  name: 'YATHI VANA',
  tagline: 'Beyond the Ordinary',
  logo: '/images/brand/yathi-vana-logo.webp',
  logoSmall: '/images/brand/yathi-vana-logo-sm.webp',
  logoAlt: 'YATHI VANA — Beyond the Ordinary',
  descriptor: 'A nature-inspired retreat · Karnataka',
}

export const nav = [
  { label: 'Story', href: '#story' },
  { label: 'People', href: '#people' },
  { label: 'Stay', href: '#stay' },
  { label: 'Dining', href: '#dining' },
  { label: 'Experiences', href: '#experiences' },
  { label: 'Gatherings', href: '#gatherings' },
  { label: 'Location', href: '#location' },
]

/* The cinematic opening. Each scene's text appears as the journey reaches it. */
export const hero = {
  scrollCue: 'Scroll to begin the journey',
  skip: 'Skip intro',
  scenes: [
    { eyebrow: 'Chapter I — The Forest', title: 'Somewhere, the forest is waiting.' },
    { eyebrow: 'The Leaf', title: 'Every journey begins with a single leaf letting go.' },
    { eyebrow: 'The River', title: 'It follows the water, through layer upon layer of green.' },
    { eyebrow: 'The Arrival', title: 'Until the forest opens — and a place of quiet arrival appears.' },
  ],
  revealImage: '/images/resort/exterior.webp',
  revealImageSmall: '/images/resort/exterior-960.webp',
  revealImageAlt: 'Artistic impression of a YATHI VANA cottage at dusk, surrounded by gardens',
  revealCaption: 'Artistic impression',
  cta: 'Explore the Experience',
}

export const story = {
  chapter: 'Chapter II',
  label: 'Our Story',
  statement:
    'Some places are built. Others are grown — slowly, patiently, in conversation with the land around them.',
  paragraphs: [
    'YATHI VANA began with a simple conviction: that the most memorable places do not compete with nature — they listen to it. Here, architecture steps back so the forest can step forward, in the light that filters through the leaves, in the textures of stone and timber, in the quiet that settles over the evening.',
    'Vana is the old word for forest. It is where we begin, and where every part of this place returns. Each cottage, each garden path, each shared table is imagined as part of one unhurried story — a story that asks you to slow down, look closer and stay a little longer.',
    'We are building it with patience, because the things worth remembering are rarely rushed.',
  ],
  principles: [
    { numeral: 'I', title: 'Rooted in nature', text: 'Design that follows the land, the light and the rhythm of the day.' },
    { numeral: 'II', title: 'Crafted with intention', text: 'Spaces imagined to feel honest, warm and enduring.' },
    { numeral: 'III', title: 'Hospitality from the heart', text: 'Warmth that is felt, never performed.' },
  ],
}

export const stay = {
  chapter: 'Chapter IV',
  label: 'The Stay',
  title: 'Twenty cottages. Four characters.',
  intro:
    'Twenty cottages, gathered in four themes of five — each with its own mood, its own palette and its own way of welcoming you home to the forest.',
  stats: [
    { value: '20', label: 'Cottages' },
    { value: '04', label: 'Themes' },
    { value: '05', label: 'Cottages per theme' },
  ],
  /* Theme names below are proposals inspired by the brand palette — rename freely. */
  themes: [
    {
      name: 'Forest',
      line: 'Held by the canopy',
      text: 'Deep, sheltering greens and the hush of the woods — a retreat that feels gently held.',
      tone: 'forest',
      count: 'Five cottages',
    },
    {
      name: 'Sandstone',
      line: 'Grounded in earth',
      text: 'Warm, sunlit textures and a quiet sense of permanence — calm, steady and serene.',
      tone: 'sandstone',
      count: 'Five cottages',
    },
    {
      name: 'Sage',
      line: 'Breathing with the garden',
      text: 'Soft botanical light, airy and restorative — for mornings that unfold slowly.',
      tone: 'sage',
      count: 'Five cottages',
    },
    {
      name: 'Terracotta',
      line: 'Warmed by the evening',
      text: 'The glow of fired clay and dusk — rich, intimate and wonderfully unhurried.',
      tone: 'terracotta',
      count: 'Five cottages',
    },
  ],
  image: '/images/resort/interior.webp',
  imageSmall: '/images/resort/interior-960.webp',
  imageAlt: 'Artistic impression of a YATHI VANA cottage interior with warm timber and greenery',
  imageCaption: 'Artistic impression — interiors are indicative',
}

export const dining = {
  chapter: 'Chapter V',
  label: 'Dining',
  title: 'A table worth gathering around.',
  intro:
    'Our restaurant will welcome every appetite, with both vegetarian and non-vegetarian cuisine — prepared with care and served with the warmth of a home kitchen.',
  offerings: [
    {
      title: 'Vegetarian',
      text: 'Thoughtfully prepared vegetarian dishes — honest in flavour and generous in spirit.',
    },
    {
      title: 'Non-Vegetarian',
      text: 'Carefully prepared non-vegetarian dishes for those who seek something heartier.',
    },
  ],
}

export const experiences = {
  chapter: 'Chapter VI',
  label: 'Experiences',
  title: 'Slow down. Look closer.',
  items: [
    {
      title: 'Gardens',
      text: 'Landscaped gardens to wander, rest and breathe in — made to change with the light of the day.',
      tone: 'sage',
    },
    {
      title: 'Photography Spaces',
      text: 'Thoughtfully framed corners and natural backdrops for the moments you will want to keep.',
      tone: 'sandstone',
    },
    {
      title: 'Nature-Inspired Experiences',
      text: 'Unhurried experiences that draw you closer to the living world around you.',
      tone: 'forest',
    },
  ],
}

export const events = {
  chapter: 'Chapter VII',
  label: 'Events & Corporate',
  title: 'Occasions, held by nature.',
  intro:
    'From personal celebrations to corporate gatherings, YATHI VANA is being shaped to host occasions with space, privacy and a sense of calm that is hard to find in the city.',
  items: ['Celebrations & family occasions', 'Corporate gatherings & offsites', 'Meetings in a natural setting'],
}

export const location = {
  chapter: 'Chapter VIII',
  label: 'Location',
  title: 'Near NH48, Karnataka.',
  intro: 'Close to the national highway, yet a world away.',
  note: 'Precise directions and the full address will be shared ahead of opening.',
}

export const contact = {
  chapter: 'Chapter IX',
  label: 'Contact & Enquiry',
  title: 'Begin your journey.',
  intro:
    'YATHI VANA is taking shape. Share your details and we will keep you informed as we approach opening.',
  interests: ['Stay', 'Dining', 'Events & corporate', 'General enquiry'],
  /*
   * The form is NOT connected yet. When you choose a free form service
   * (e.g. Web3Forms or Formspree), paste its endpoint URL here and the
   * form will start sending. Until then the button explains that
   * enquiries open soon.
   */
  endpoint: null,
  pendingMessage: 'Our enquiry desk opens soon. Thank you for your patience.',
  successMessage: 'Thank you. We have received your enquiry and will be in touch.',
}

export const footer = {
  note: 'Imagery shown is an artistic impression and indicative only.',
  copyright: `© ${new Date().getFullYear()} YATHI VANA. All rights reserved.`,
}
