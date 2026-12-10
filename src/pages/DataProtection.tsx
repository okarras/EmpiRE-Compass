import { Box, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import LegalSection from '../components/Legal/LegalSection';
import ContactAddress from '../components/Legal/ContactAddress';
import {
  CONTROLLER,
  DATA_PROTECTION_OFFICER,
  DATA_SUBJECT_RIGHTS,
  PROCESSING_ACTIVITIES,
  SUPERVISORY_AUTHORITY,
} from '../components/Legal/privacyContent';
import { PRIVACY_POLICY_VERSION } from '../constants/privacy';

const DataProtection = () => {
  const { templateId = 'R186491' } = useParams();

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1, fontWeight: 700 }}>
        Data Protection Declaration
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Version: {PRIVACY_POLICY_VERSION}
      </Typography>

      <Typography paragraph>
        This declaration informs you about the processing of personal data when
        you use EmpiRE-Compass, in accordance with Art. 13 of the General Data
        Protection Regulation (GDPR). Registered users additionally find all
        details on their user account in the{' '}
        <Link
          component={RouterLink}
          to={`/${templateId}/data-protection/info-sheet`}
        >
          Data Protection Information Sheet
        </Link>
        .
      </Typography>

      <LegalSection title="Controller">
        <ContactAddress
          lines={[CONTROLLER.name, ...CONTROLLER.lines]}
          phone={CONTROLLER.phone}
          email={CONTROLLER.email}
        />
        <Typography paragraph>
          The TIB is a foundation under public law of the State of Lower Saxony.
          For its legal representation, see the{' '}
          <Link
            href="https://www.tib.eu/en/imprint"
            target="_blank"
            rel="noopener noreferrer"
          >
            imprint
          </Link>
          .
        </Typography>
      </LegalSection>

      <LegalSection title="Data protection officer">
        <ContactAddress {...DATA_PROTECTION_OFFICER} />
      </LegalSection>

      {PROCESSING_ACTIVITIES.map((activity) => (
        <LegalSection key={activity.id} id={activity.id} title={activity.title}>
          <Typography paragraph>{activity.description}</Typography>
          <Box component="dl" sx={{ m: 0 }}>
            {activity.details.map(({ label, text }) => (
              <Box key={label} sx={{ mb: 1.5 }}>
                <Typography component="dt" sx={{ fontWeight: 600 }}>
                  {label}
                </Typography>
                <Typography component="dd" sx={{ ml: 0 }}>
                  {text}
                </Typography>
              </Box>
            ))}
          </Box>
        </LegalSection>
      ))}

      <LegalSection title="Your rights">
        <Typography paragraph>
          You have the following rights regarding your personal data:
        </Typography>
        <Box component="ul" sx={{ pl: 3, mt: 0 }}>
          {DATA_SUBJECT_RIGHTS.map((right) => (
            <li key={right}>
              <Typography>{right}</Typography>
            </li>
          ))}
        </Box>
        <Typography paragraph>
          To exercise your rights, please contact the data protection officer
          (see above). There is no automated decision-making, including
          profiling, within the meaning of Art. 22 GDPR.
        </Typography>
      </LegalSection>

      <LegalSection title="Supervisory authority">
        <ContactAddress {...SUPERVISORY_AUTHORITY} />
      </LegalSection>
    </Container>
  );
};

export default DataProtection;
