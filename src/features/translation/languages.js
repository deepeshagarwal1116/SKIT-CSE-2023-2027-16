// Languages offered for narration. `code` is the IndicTrans2 code the server expects;
// `speech` is the BCP-47 tag used to pick a browser voice.
// `authored: true` languages are not machine-translated: each visualizer writes them by
// hand in its steps (`step.authored[code]` = { text, speech }).
export const LANGUAGES = [
  { code: "eng_Latn", label: "English", native: "English", speech: "en-IN" },
  { code: "hin_Deva", label: "Hindi", native: "हिन्दी", speech: "hi-IN" },
  { code: "hinglish", label: "Hinglish", native: "Hinglish", speech: "hi-IN", authored: true },
  { code: "ben_Beng", label: "Bengali", native: "বাংলা", speech: "bn-IN" },
  { code: "mar_Deva", label: "Marathi", native: "मराठी", speech: "mr-IN" },
  { code: "guj_Gujr", label: "Gujarati", native: "ગુજરાતી", speech: "gu-IN" },
  { code: "pan_Guru", label: "Punjabi", native: "ਪੰਜਾਬੀ", speech: "pa-IN" },
  { code: "tam_Taml", label: "Tamil", native: "தமிழ்", speech: "ta-IN" },
  { code: "tel_Telu", label: "Telugu", native: "తెలుగు", speech: "te-IN" },
  { code: "kan_Knda", label: "Kannada", native: "ಕನ್ನಡ", speech: "kn-IN" },
  { code: "mal_Mlym", label: "Malayalam", native: "മലയാളം", speech: "ml-IN" },
];

export const ENGLISH = LANGUAGES[0].code;
export const getLanguage = (code) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
