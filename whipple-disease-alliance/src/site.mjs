// Site-wide settings, navigation order and interface texts.

export const site = {
  name: 'Whipple Disease Alliance',
  languages: ['en', 'nl'],
  // Shown on every medical page; update when content is revised.
  lastUpdated: { en: '19 December 2026', nl: '19 december 2026' },
};

// Order of the pages in each section's side navigation.
export const nav = {
  patients: [
    'patients/index',
    'patients/what-is-whipples-disease',
    'patients/symptoms',
    'patients/diagnosis',
    'patients/treatment',
    'patients/life-after-treatment',
    'patients/letter-for-your-doctor',
  ],
  professionals: [
    'professionals/index',
    'professionals/when-to-suspect',
    'professionals/diagnostic-pathway',
    'professionals/clinical-forms',
    'professionals/treatment-and-follow-up',
    'professionals/literature',
    'professionals/laboratories-and-experts',
  ],
};

export const ui = {
  en: {
    tagline: 'Connecting patients, clinicians and researchers to make Whipple\u2019s disease known, recognised and better understood.',
    skip: 'Skip to content',
    switchTo: 'Nederlands',
    nav: {
      label: 'Main navigation',
      patients: 'Patients & families',
      professionals: 'Healthcare professionals',
      about: 'About',
      involved: 'Get involved',
    },
    section: {
      general: 'Whipple Disease Alliance',
      'general-about': 'About the Alliance',
      'general-involved': 'Get involved',
      patients: 'For patients & families',
      professionals: 'For healthcare professionals',
    },
    review: {
      status: 'Awaiting medical review',
      text: 'This page is based on published literature and has not yet been checked by a medical reviewer.',
      updated: 'Last updated',
    },
    disclaimer: 'This website offers general information and is not a substitute for personal medical advice. Always discuss your own situation with a doctor.',
    footer: {
      label: 'Footer',
      board: 'Medical Advisory Board',
      policy: 'Editorial policy',
      legal: 'The Whipple Disease Alliance is an independent, non-commercial initiative. It accepts no advertising.',
    },
  },
  nl: {
    tagline: 'Verbindt pati\u00ebnten, artsen en onderzoekers om de ziekte van Whipple bekender, beter herkenbaar en beter begrepen te maken.',
    skip: 'Naar de inhoud',
    switchTo: 'English',
    nav: {
      label: 'Hoofdnavigatie',
      patients: 'Pati\u00ebnten & naasten',
      professionals: 'Zorgverleners',
      about: 'Over ons',
      involved: 'Doe mee',
    },
    section: {
      general: 'Whipple Disease Alliance',
      'general-about': 'Over de Alliance',
      'general-involved': 'Doe mee',
      patients: 'Voor pati\u00ebnten & naasten',
      professionals: 'Voor zorgverleners',
    },
    review: {
      status: 'Wacht op medische review',
      text: 'Deze pagina is gebaseerd op gepubliceerde literatuur en is nog niet gecontroleerd door een medisch reviewer.',
      updated: 'Laatst bijgewerkt op',
    },
    disclaimer: 'Deze website biedt algemene informatie en vervangt geen persoonlijk medisch advies. Bespreek uw eigen situatie altijd met een arts.',
    footer: {
      label: 'Voettekst',
      board: 'Medische adviesraad',
      policy: 'Redactiebeleid',
      legal: 'De Whipple Disease Alliance is een onafhankelijk, niet-commercieel initiatief en accepteert geen advertenties.',
    },
  },
};
