/**
 * YATHI VANA — the cinematic chapters
 * ------------------------------------
 * The opening (Chapter I — The Forest) is followed by four more full-screen
 * "film" chapters placed between the sections of the site:
 *
 *   The Water        → between The People and The Stay
 *   The Stay         → straight after The Water, before the cottages
 *   The Experience   → between The Stay and Dining
 *   The Destination  → after the enquiry form, leading into the footer
 *
 * HOW MEDIA WORKS
 *  • Put files in  public/media/…  and write their paths below.
 *  • `video` is an .mp4 (H.264), `poster` is a still image shown while the
 *    video loads (and on devices that block autoplay).
 *  • A chapter with NO media is simply not shown — nothing breaks.
 *  • Stock footage shows other places. Keep `caption` honest
 *    (e.g. 'Mood imagery — not of the property') until real footage of
 *    YATHI VANA replaces it.
 *  • `credit` is optional; fill it in when a licence asks for attribution.
 */

/**
 * Real photographed leaves, cut out on a transparent background (.webp/.png).
 * They fly towards the camera between chapters, and occasionally drift past.
 * While this list is empty the transitions use a soft forest-green pass instead.
 */
export const leaves = [
  // { src: '/media/leaves/leaf-1.webp', width: 900, height: 1400 },
]

export const chapters = {
  water: {
    id: 'the-water',
    eyebrow: 'The Journey',
    title: 'The Water',
    line: 'Here, time learns to move at the pace of water.',
    media: null, // { video: '/media/water.mp4', poster: '/media/water.webp' }
    caption: 'Mood imagery — not of the property',
    credit: null,
    move: 'drift',
    leaf: 0,
  },
  stay: {
    id: 'the-stay',
    eyebrow: 'The Journey',
    title: 'The Stay',
    line: 'Shelter, shaped by the forest around it.',
    media: {
      image: '/images/resort/exterior.webp',
      imageSmall: '/images/resort/exterior-960.webp',
      alt: 'Artistic impression of a YATHI VANA cottage at dusk, surrounded by gardens',
    },
    caption: 'Artistic impression',
    credit: null,
    move: 'dolly',
    leaf: null, // follows The Water directly, so it dissolves instead of using a leaf
  },
  experience: {
    id: 'the-experience',
    eyebrow: 'The Journey',
    title: 'The Experience',
    line: 'Gardens to wander. A table to gather around.',
    media: null, // { video: '/media/experience.mp4', poster: '/media/experience.webp' }
    caption: 'Mood imagery — not of the property',
    credit: null,
    move: 'tilt',
    leaf: 1,
  },
  destination: {
    id: 'the-destination',
    eyebrow: 'The Journey',
    title: 'The Destination',
    line: 'Where the journey has been leading all along.',
    media: null, // { video: '/media/aerial.mp4', poster: '/media/aerial.webp' }
    caption: 'Mood imagery — not of the property',
    credit: null,
    move: 'aerial',
    leaf: 2,
  },
}
