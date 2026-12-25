/**
 * ============================================================
 *  WEDDING WEBSITE CONFIGURATION (EASY TO EDIT!)
 *  Edit any text, date, venue, or event below and save.
 *  Refresh index.html in your browser to see your changes.
 * ============================================================
 */
window.WEDDING_DATA = {
  // --- Video Loading Screen (Plays first while page loads) ---
  loadingScreen: {
    enabled: true, // Set false to skip straight to the silk curtain cover
    videoSrc: "assets/loading-intro.mp4",
    posterSrc: "assets/loading-poster.jpg",
    layout: "fullscreen", // "fullscreen" (fills frame) or "card" (smaller framed video)
    zoomScale: 1.0, // e.g., 1.08 to slightly zoom in
    playbackRate: 1.35, // 1.0 = original 10s, 1.35 = ~7.4s, 1.8 = ~5.5s
    startSeconds: 0, // Skip first N seconds (e.g., 2.0 jumps straight to monogram)
    endSeconds: 0, // Stop early at N seconds (0 = play to full end)
    muted: true, // Must stay true for automatic playback on phones
    showSoundToggle: true,
    showProgressBar: true,
    autoAdvance: true, // Automatically enter the silk cover when video ends
    skipLabel: "Skip", // Set "" to hide Skip button
    caption: "", // Optional text e.g. "Loading invitation..."
    fadeOutMs: 700
  },

  // --- Couple & Header ---
  shubhVivahLabel: "शुभ विवाह",
  mantra: "॥ श्री गणेशाय नमः ॥",
  brideFirst: "Siya",
  groomFirst: "Dev",
  shortDate: "21 February 2027",
  city: "Jodhpur",

  // --- Intro Curtain ---
  curtainHint: "Pull the jhumka",
  skipIntroText: "Skip",

  // --- Formal Invitation Card ---
  invitationEyebrow: "Our invitation",
  eldersBlessing:
    "With the blessings of our elders, we invite you to celebrate the wedding of",
  brideFullName: "Siya Kapoor",
  brideParents: "Daughter of Nisha & Rajiv Kapoor",
  groomFullName: "Dev Singh",
  groomParents: "Son of Aditi & Vikram Singh",
  ceremonyDayDate: "Sunday, 21 February 2027",
  ceremonyTimings: "Baraat at 4:30 pm · Pheras at 6:00 pm",
  venueName: "Umaid Bhawan Palace",
  venueAddress: "Circuit House Road, Jodhpur, Rajasthan",
  venueMapUrl: "https://maps.google.com/?q=Umaid+Bhawan+Palace+Jodhpur+Rajasthan",

  // --- Save the Date & Live Countdown ---
  saveTheDateEyebrow: "A SUNDAY IN JODHPUR",
  saveTheDateHeading: "Save the date",
  // Format: YYYY-MM-DDTHH:MM:SS+05:30 (updates both calendar months, heart & countdown!)
  weddingDateISO: "2027-02-21T16:30:00+05:30",

  // --- Celebrations Schedule (Add, remove, or edit events here) ---
  celebrationsRange: "19 – 21 FEBRUARY",
  celebrationsHeading: "The celebrations",
  events: [
    {
      title: "Mehendi & Sangeet",
      dateTime: "Friday, 19 Feb · 4:00 PM",
      location: "Palace Courtyard Lawns",
      dressCode: "Pastels & Florals",
      image: "assets/celebration-sangeet.jpg",
      imagePosition: "center 35%"
    },
    {
      title: "Haldi Morning",
      dateTime: "Saturday, 20 Feb · 11:00 AM",
      location: "Baradari Terrace",
      dressCode: "Shades of Yellow & Ivory",
      image: "assets/celebration-haldi.jpg",
      imagePosition: "center 32%"
    },
    {
      title: "Baraat & Pheras",
      dateTime: "Sunday, 21 Feb · 4:30 PM",
      location: "Umaid Bhawan Palace",
      dressCode: "Traditional Indian Festive",
      image: "assets/hero-jodhpur.jpg",
      imagePosition: "center 72%"
    }
  ],

  // --- Simple RSVP & Farewell ---
  rsvpTitle: "Kindly RSVP",
  rsvpNote: "We would be honoured by your presence as we begin our forever.",
  // Leave blank ("") for built-in RSVP form, or paste a WhatsApp / Google Form URL:
  rsvpUrl: "",
  rsvpButtonLabel: "Send Your Blessings / RSVP",
  footerLine: "Save us a dance in Jodhpur.",
  footerText: "With all our love, Siya & Dev",

  // --- Background Music ---
  // Drop your own MP3 into assets/ and set e.g. "assets/music.mp3".
  // Leave empty ("") to play the gentle built-in acoustic chime when unmuted.
  musicSrc: ""
};
