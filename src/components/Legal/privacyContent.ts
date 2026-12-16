// Content of the EmpiRE-Compass data protection declaration. Each processing
// activity lists the information TIB's data protection guideline requires:
// data categories, purpose, legal basis, recipients, storage period and the
// consequences of not providing data / options to object.
//
// Keep this in sync with what the app actually does. When adding a feature
// that processes personal data or loads third-party content, add it here and
// bump PRIVACY_POLICY_VERSION in src/constants/privacy.ts.

export interface ProcessingActivity {
  id: string;
  title: string;
  description: string;
  details: { label: string; text: string }[];
}

export const CONTROLLER = {
  name: 'Technische Informationsbibliothek (TIB)',
  lines: ['Welfengarten 1 B', '30167 Hannover', 'Germany'],
  phone: '+49 511 762-8989',
  email: 'information@tib.eu',
};

export const DATA_PROTECTION_OFFICER = {
  lines: [
    'Technische Informationsbibliothek (TIB)',
    'Data protection officer',
    'Welfengarten 1 B',
    '30167 Hannover',
    'Germany',
  ],
  phone: '+49 511 762-8138',
  email: 'datenschutz@tib.eu',
};

export const SUPERVISORY_AUTHORITY = {
  lines: [
    'Die Landesbeauftragte für den Datenschutz Niedersachsen',
    'Prinzenstraße 5',
    '30159 Hannover',
    'Germany',
  ],
  phone: '+49 511 120-4500',
  email: 'poststelle@lfd.niedersachsen.de',
};

const PUBLIC_TASK =
  'Art. 6(1)(e) GDPR in conjunction with § 3 NDSG (performance of TIB’s public task of providing research infrastructure).';

export const PROCESSING_ACTIVITIES: ProcessingActivity[] = [
  {
    id: 'server-logs',
    title: 'Collection of general data and information (log files)',
    description:
      'Whenever a data subject calls the EmpiRE-Compass web pages (empire-compass.tib.eu) or its backend (empire-compass-backend.tib.eu), these pages automatically collect information in so-called server log files, which your browser automatically transmits. The website and backend are hosted on behalf of the TIB by Vercel. As a general rule, this data is not attributable to a particular person. This data will not be merged with other data sources.',
    details: [
      {
        label: 'Data',
        text: 'IP address, date and time of the request, requested page or resource, referrer URL, browser type and version, operating system.',
      },
      {
        label: 'Purpose',
        text: 'Collecting the information is a technical necessity to display the website and ensure its stability and security, including detecting and defending against attacks.',
      },
      { label: 'Legal basis', text: PUBLIC_TASK },
      {
        label: 'Recipients',
        text: 'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA, as hosting provider, and the TIB staff responsible for operating the service. The transfer to the USA is based on the EU-US Data Privacy Framework.',
      },
      {
        label: 'Storage period',
        text: 'Log files are deleted as soon as they are no longer required for these purposes.',
      },
      {
        label: 'Objection',
        text: 'Processing is technically required to display the website; it is not possible to use the website without it.',
      },
    ],
  },
  {
    id: 'local-storage',
    title: 'Local storage in your browser',
    description:
      'EmpiRE-Compass does not use web analytics or tracking and does not create user profiles. The website stores some settings in your browser’s local storage so that functions you use keep working. This data stays on your device and is not transmitted to the TIB.',
    details: [
      {
        label: 'Data',
        text: 'Display preferences (e.g. light/dark mode), AI configuration including any API keys you enter yourself, the history of your AI-generated questions, the question you are currently editing, and your login session data.',
      },
      {
        label: 'Purpose',
        text: 'Providing the functions you explicitly use.',
      },
      {
        label: 'Legal basis',
        text:
          '§ 25(2) No. 2 TDDDG (storage strictly necessary for a service you requested); for any personal data, ' +
          PUBLIC_TASK,
      },
      { label: 'Recipients', text: 'None – the data remains on your device.' },
      {
        label: 'Storage period',
        text: 'Until you delete it, e.g. via the delete functions in the app or by clearing your browser’s site data.',
      },
    ],
  },
  {
    id: 'login',
    title: 'Login with an ORKG account',
    description:
      'Some functions (e.g. submitting contributions or community questions) require you to log in. Login is handled by the ORKG account service (accounts.orkg.org), which is also operated by the TIB. Registering an ORKG account is subject to the ORKG data protection declaration (https://orkg.org/page/data-protection). The account service sets cookies required for the login session.',
    details: [
      {
        label: 'Data',
        text: 'ORKG user ID, e-mail address and display name, transmitted from the account service to EmpiRE-Compass when you log in.',
      },
      {
        label: 'Purpose',
        text: 'Authenticating you and providing functions that require a login.',
      },
      {
        label: 'Legal basis',
        text: 'Art. 6(1)(b) GDPR (use of the functions you requested).',
      },
      {
        label: 'Further information',
        text: 'Details on the user account kept by EmpiRE-Compass are given in the Data Protection Information Sheet for registered users.',
      },
    ],
  },
  {
    id: 'contributions',
    title: 'Contributions and community content',
    description:
      'Logged-in users can submit papers, questionnaire answers and community questions. Paper authors can verify the data on their paper via a personal verification link.',
    details: [
      {
        label: 'Data',
        text: 'The content you submit, your ORKG user ID as submitter, the time of submission and, for author verifications, the name you enter.',
      },
      {
        label: 'Purpose',
        text: 'Reviewing contributions and integrating approved content into the EmpiRE-Compass data and the ORKG.',
      },
      {
        label: 'Legal basis',
        text: 'Art. 6(1)(b) GDPR (use of the contribution function you requested).',
      },
      {
        label: 'Recipients',
        text: 'EmpiRE-Compass administrators. Approved content is published in the ORKG and on this website. Shared community questions are shown publicly with your ORKG display name; your e-mail address is never shown. Data is stored in Google Cloud Firestore (see “Hosting of application data”).',
      },
      {
        label: 'Storage period',
        text: 'Until you request deletion or the service is discontinued. Published research data in the ORKG remains available under its licence.',
      },
      {
        label: 'Consequences of not providing data',
        text: 'Without this data you cannot submit contributions; all other functions remain available.',
      },
    ],
  },
  {
    id: 'ai',
    title: 'AI functions',
    description:
      'EmpiRE-Compass offers optional AI functions (e.g. generating custom questions and charts). When you use them, the text you enter and the data required to answer it are sent to an external AI provider. Please do not enter personal data into AI prompts.',
    details: [
      {
        label: 'Data',
        text: 'Your prompt, the selected model and the research data required to answer it. If you use the AI functions with the TIB-provided access, requests are sent via the TIB backend, so the provider does not receive your IP address. If you enter your own API key, your browser contacts the provider directly and the provider receives your IP address.',
      },
      {
        label: 'Purpose',
        text: 'Generating the answers, queries and charts you request.',
      },
      { label: 'Legal basis', text: PUBLIC_TASK },
      {
        label: 'Recipients',
        text: 'Depending on the model you choose: OpenAI, Groq, Mistral AI, Google (Gemini) or OpenRouter. Some providers are located in the USA; transfers are based on the EU-US Data Privacy Framework or the EU standard contractual clauses. The providers’ own data protection policies apply.',
      },
      {
        label: 'Storage period',
        text: 'EmpiRE-Compass keeps your AI history only in your browser (see above). Storage at the provider is governed by the provider’s terms.',
      },
      {
        label: 'Usage limits',
        text: 'To prevent abuse, the number of AI requests is limited to 25 per 24 hours. For this purpose, the backend stores a request counter with the time of your last request, linked to your ORKG user ID if you are logged in, or to a pseudonymised (keyed hash) form of your IP address if you are not; your IP address itself is not stored. The counter is deleted automatically after the 24-hour period has expired.',
      },
      {
        label: 'Ratings',
        text: 'If you rate an AI-generated result while logged in, your rating, optional comment, ORKG user ID and e-mail address are stored to evaluate and improve the AI functions.',
      },
      {
        label: 'Consequences of not providing data',
        text: 'Use of the AI functions is voluntary; all other functions remain available without them.',
      },
    ],
  },
  {
    id: 'contact',
    title: 'Contact possibility via the web pages',
    description:
      'The EmpiRE-Compass web pages contain information that enables quick electronic contacting by email, also for users who are not logged in. The personal data transmitted by the data subject to the TIB via email are automatically stored internally and only for the purpose of processing or contacting the data subject.',
    details: [
      {
        label: 'Data',
        text: 'Your e-mail address, name if provided, and the content of your message.',
      },
      {
        label: 'Purpose',
        text: 'Processing your enquiry and contacting you following clarification of your concern.',
      },
      { label: 'Legal basis', text: PUBLIC_TASK },
      {
        label: 'Recipients',
        text: 'The members of the EmpiRE-Compass team at the TIB who process your enquiry.',
      },
      {
        label: 'Storage period',
        text: 'Until your enquiry has been fully processed, unless statutory retention obligations apply.',
      },
      {
        label: 'Consequences of not providing data',
        text: 'Without your e-mail address we cannot answer your enquiry.',
      },
    ],
  },
  {
    id: 'hosting',
    title: 'Hosting of application data (Google Cloud Firestore)',
    description:
      'Application data such as user accounts, contributions, community questions, AI ratings, AI usage counters and backend request logs are stored in Google Cloud Firestore (Google Firebase) on behalf of the TIB. The browser does not connect to Firestore directly; all access goes through the EmpiRE-Compass backend. Administrators create backups of this data for recovery purposes.',
    details: [
      {
        label: 'Recipients',
        text: 'Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland, as storage provider. Application data is stored in the United States (Cloud Firestore multi-region nam5). The transfer to the USA is based on the EU-US Data Privacy Framework.',
      },
      {
        label: 'Request logs',
        text: 'For operation and abuse prevention, the backend logs data operations (time, operation, affected record, success or error, and request data with secrets removed). Logs are deleted as soon as they are no longer required for these purposes.',
      },
    ],
  },
  {
    id: 'external-content',
    title: 'Embedded and external content',
    description:
      'Some pages load content from other servers. When this happens, your browser transmits your IP address and technical request data to that server.',
    details: [
      {
        label: 'TIB AV-Portal',
        text: 'Videos are embedded from the TIB AV-Portal (av.tib.eu), operated by the TIB. See the AV-Portal data protection declaration.',
      },
      {
        label: 'ORKG',
        text: 'Research data is retrieved from the Open Research Knowledge Graph (orkg.org), operated by the TIB.',
      },
      {
        label: 'jsDelivr',
        text:
          'The code editor and AI-generated charts load program libraries from the jsDelivr content delivery network (cdn.jsdelivr.net). Legal basis: ' +
          PUBLIC_TASK,
      },
    ],
  },
];

export const DATA_SUBJECT_RIGHTS = [
  'Right of access to your personal data (Art. 15 GDPR)',
  'Right to rectification (Art. 16 GDPR)',
  'Right to erasure (Art. 17 GDPR)',
  'Right to restriction of processing (Art. 18 GDPR)',
  'Right to data portability (Art. 20 GDPR)',
  'Right to object to processing based on Art. 6(1)(e) GDPR (Art. 21 GDPR)',
  'Right to withdraw consent at any time with effect for the future (Art. 7(3) GDPR)',
  'Right to lodge a complaint with a supervisory authority (Art. 77 GDPR)',
];
