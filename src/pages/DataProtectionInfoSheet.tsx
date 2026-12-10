import { Box, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import LegalSection from '../components/Legal/LegalSection';
import ContactAddress from '../components/Legal/ContactAddress';
import {
  CONTROLLER,
  DATA_PROTECTION_OFFICER,
  SUPERVISORY_AUTHORITY,
} from '../components/Legal/privacyContent';
import { PRIVACY_POLICY_VERSION } from '../constants/privacy';

// Information sheet for registered users (Art. 13 GDPR), required by TIB for
// services with user registration. It is linked from the data protection
// declaration and from the acknowledgement checkbox shown on first login.
const ACCOUNT_DATA = [
  'ORKG user ID, e-mail address and display name (taken from your ORKG account)',
  'Date of your first and most recent login',
  'Your role in EmpiRE-Compass (e.g. administrator) and permissions',
  'Date and version of your acknowledgement of this information sheet',
  'Contributions and community questions you submit, linked to your user ID',
  'Ratings and comments you give on AI-generated results, and your AI request counter (number of requests in the last 24 hours, deleted after that period)',
];

const BulletList = ({ items }: { items: string[] }) => (
  <Box component="ul" sx={{ pl: 3, mt: 0 }}>
    {items.map((item) => (
      <li key={item}>
        <Typography>{item}</Typography>
      </li>
    ))}
  </Box>
);

const DataProtectionInfoSheet = () => {
  const { templateId = 'R186491' } = useParams();

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1, fontWeight: 700 }}>
        Data Protection Information Sheet for Registered Users
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Version: {PRIVACY_POLICY_VERSION}
      </Typography>

      <Typography paragraph>
        This information sheet explains how the TIB processes your personal data
        when you log in to EmpiRE-Compass with your ORKG account (Art. 13 GDPR).
        It supplements the{' '}
        <Link component={RouterLink} to={`/${templateId}/data-protection`}>
          Data Protection Declaration
        </Link>
        .
      </Typography>

      <LegalSection title="1. Controller and data protection officer">
        <ContactAddress
          lines={[CONTROLLER.name, ...CONTROLLER.lines]}
          phone={CONTROLLER.phone}
          email={CONTROLLER.email}
        />
        <Typography sx={{ fontWeight: 600 }}>
          Data protection officer
        </Typography>
        <ContactAddress {...DATA_PROTECTION_OFFICER} />
      </LegalSection>

      <LegalSection title="2. Categories of data">
        <Typography paragraph>
          When you log in for the first time, EmpiRE-Compass creates a user
          account containing the following data:
        </Typography>
        <BulletList items={ACCOUNT_DATA} />
      </LegalSection>

      <LegalSection title="3. Purposes and legal basis">
        <Typography paragraph>
          The data is processed to authenticate you, to manage permissions, to
          let you submit and track contributions and community questions, to let
          administrators review submissions, and to document that you were
          informed about data protection. The legal basis is Art. 6(1)(b) GDPR
          (provision of the functions you use).
        </Typography>
      </LegalSection>

      <LegalSection title="4. Recipients">
        <BulletList
          items={[
            'EmpiRE-Compass administrators at the TIB',
            'Vercel Inc. (USA) as hosting provider; the transfer to the USA is based on the EU-US Data Privacy Framework',
            'Google Ireland Limited as storage provider (Google Cloud Firestore, United States multi-region nam5); the transfer to the USA is based on the EU-US Data Privacy Framework',
            'Approved contributions are published in the ORKG and on this website',
          ]}
        />
      </LegalSection>

      <LegalSection title="5. Storage period">
        <Typography paragraph>
          Your account data is stored until you request deletion or the service
          is discontinued. The documentation of your acknowledgement is kept for
          the same period.
        </Typography>
      </LegalSection>

      <LegalSection title="6. Obligation to provide data">
        <Typography paragraph>
          Providing this data is neither legally nor contractually required.
          Without it, you cannot use functions that require a login; all other
          functions of EmpiRE-Compass remain available without logging in.
        </Typography>
      </LegalSection>

      <LegalSection title="7. Your rights">
        <Typography paragraph>
          You have the right of access (Art. 15 GDPR), rectification (Art. 16),
          erasure (Art. 17), restriction of processing (Art. 18) and data
          portability (Art. 20). To exercise these rights or to have your
          account deleted, contact the data protection officer. There is no
          automated decision-making (Art. 22 GDPR). You also have the right to
          lodge a complaint with the supervisory authority (Art. 77 GDPR):
        </Typography>
        <ContactAddress {...SUPERVISORY_AUTHORITY} />
      </LegalSection>
    </Container>
  );
};

export default DataProtectionInfoSheet;
