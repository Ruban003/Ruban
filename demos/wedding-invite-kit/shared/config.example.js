/**
 * WEDDING INVITATION CONFIGURATION
 * Edit only the values inside quotes below.
 * Works both when opened locally (file://) and deployed online (Vercel/Netlify/GitHub Pages).
 */
window.WEDDING_CONFIG = {
  couple: {
    partner1: "Aarav",
    partner2: "Meera",
    monogram: "A & M",
    tagline: "Two souls, one sacred journey",
    hashtag: "#AaravWedsMeera"
  },
  hero: {
    eyebrow: "With the blessings of our families",
    subtitle: "We joyfully invite you to celebrate our wedding",
    openButtonLabel: "Open Invitation"
  },
  event: {
    // ISO 8601 format with timezone offset (e.g., +05:30 for IST)
    dateISO: "2027-02-14T10:30:00+05:30",
    displayDate: "Sunday, 14 February 2027 • 10:30 AM IST",
    venueName: "The Heritage Courtyard",
    city: "Bengaluru, India",
    mapUrl: "https://maps.google.com/?q=Bengaluru+Palace"
  },
  story: {
    heading: "Our Story",
    text: "What began as a quiet conversation over filter coffee turned into years of laughter, late-night drives, and shared dreams. We cannot wait to begin our forever surrounded by the people who mean the most to us."
  },
  schedule: [
    {
      title: "Mehendi & Sangeet",
      dateTime: "13 Feb 2027 • 5:30 PM",
      venue: "Lotus Lawn, The Heritage Courtyard",
      dressCode: "Festive Pastels",
      description: "An evening of music, dance, henna, and warm reunion."
    },
    {
      title: "Muhurtham Ceremony",
      dateTime: "14 Feb 2027 • 10:30 AM",
      venue: "Main Mandapam, The Heritage Courtyard",
      dressCode: "Traditional Silk & Ethnic",
      description: "Sacred morning vows followed by a traditional banana-leaf feast."
    },
    {
      title: "Evening Reception",
      dateTime: "14 Feb 2027 • 7:00 PM",
      venue: "Grand Ballroom, The Heritage Courtyard",
      dressCode: "Formal / Indo-Western",
      description: "Candlelit dinner, toasts, and celebrations under the stars."
    }
  ],
  // Replace 'imageUrl' with local paths like "./assets/photo1.jpg" or leave empty for ornamental cards
  gallery: [
    {
      imageUrl: "",
      caption: "First Monsoon Coffee — 2023"
    },
    {
      imageUrl: "",
      caption: "The Proposal by the Lake — 2026"
    },
    {
      imageUrl: "",
      caption: "Counting Days to Forever — 2027"
    }
  ],
  rsvp: {
    // Include country code without '+' or spaces (e.g., 919876543210)
    whatsappNumber: "910000000000",
    deadlineDate: "31 January 2027",
    defaultNote: "Kindly confirm your presence so we can prepare a warm welcome."
  },
  music: {
    enabled: false,
    // Add an MP3 file in ./assets/music.mp3 and set enabled: true
    audioUrl: "./assets/music.mp3",
    label: "Background Music"
  },
  footer: {
    note: "Your presence is the greatest gift we could ask for.",
    creditText: "Crafted with love • #AaravWedsMeera"
  }
};
