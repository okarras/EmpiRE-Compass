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

// General sections use the TIB text modules for privacy statements
// ("Textbausteine für Datenschutzerklärung", English version). The
// EmpiRE-Compass specific processing activities live in privacyContent.ts.

const DataProtection = () => {
  const { templateId = 'R186491' } = useParams();
  const internal = (path: string, label: string) => (
    <Link component={RouterLink} to={`/${templateId}/${path}`}>
      {label}
    </Link>
  );

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1, fontWeight: 700 }}>
        Data Protection Declaration
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Version: {PRIVACY_POLICY_VERSION}
      </Typography>

      <Typography paragraph>
        Data protection is of high priority for the Technische
        Informationsbibliothek (TIB). As a general rule, the use of
        EmpiRE-Compass does not require the provision of any personal data.
        However, the processing of personal data may be required where a data
        subject wants to use special services via the EmpiRE-Compass web pages.
        Where the processing of personal data is required and where there is no
        legal basis for such processing, we shall obtain the data subject’s
        consent.
      </Typography>
      <Typography paragraph>
        The processing of personal data, such as for example the data subject’s
        name, address, email address, or telephone number shall always be
        carried out in accordance with the General Data Protection Regulation
        (GDPR) and the state and institution-specific data protection rules and
        regulations applicable to the TIB. This privacy statement serves to
        inform the public about the nature, scope and purpose of the personal
        data we collect, use and process, as well as of the rights data subjects
        are entitled to.
      </Typography>
      <Typography paragraph>
        The terms used in this privacy statement are to be understood within the
        meaning of the European General Data Protection Regulation (GDPR).
      </Typography>
      <Typography paragraph>
        Further information on data protection for users who log in to
        EmpiRE-Compass can be found in the{' '}
        {internal(
          'data-protection/info-sheet',
          'data protection information sheet'
        )}
        .
      </Typography>

      <LegalSection title="Name and address of the controller">
        <Typography paragraph>
          The controller under data protection law shall be:
        </Typography>
        <ContactAddress
          lines={[CONTROLLER.name, ...CONTROLLER.lines]}
          phone={CONTROLLER.phone}
          email={CONTROLLER.email}
        />
        <Typography paragraph>
          Website:{' '}
          <Link
            href="https://www.tib.eu"
            target="_blank"
            rel="noopener noreferrer"
          >
            www.tib.eu
          </Link>
        </Typography>
        <Typography paragraph>
          The TIB is a foundation under public law of the State of Lower Saxony.
          For its legal representation, see the {internal('imprint', 'imprint')}
          .
        </Typography>
      </LegalSection>

      <LegalSection title="Name and address of the data protection officer">
        <Typography paragraph>
          The data protection officer of the controller shall be:
        </Typography>
        <Typography sx={{ fontWeight: 600 }}>Postal address:</Typography>
        <ContactAddress {...DATA_PROTECTION_OFFICER} />
        <Typography sx={{ fontWeight: 600 }}>Visiting address:</Typography>
        <ContactAddress
          lines={[
            'TIB Conti-Campus',
            'Königsworther Platz 1 B',
            '30167 Hannover',
          ]}
        />
        <Typography paragraph>
          Any data subject may contact our data protection officer directly
          regarding any and all questions and suggestions regarding data
          protection at any time.
        </Typography>
      </LegalSection>

      <LegalSection title="Supervisory authority">
        <ContactAddress {...SUPERVISORY_AUTHORITY} />
      </LegalSection>

      <LegalSection title="Cookies">
        <Typography paragraph>
          This website does not use cookies. Only when you log in does the ORKG
          account service set the cookies required for the login session (see
          “Login with an ORKG account”).
        </Typography>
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

      <LegalSection title="Routine deletion and blocking of personal data">
        <Typography paragraph>
          The TIB processes and stores the data subject’s personal data only for
          the period necessary to achieve the purpose of such storage and in
          accordance with the General Data Protection Regulation and the country
          and institution-specific data protection regulations applicable to the
          TIB. Thereafter, the personal data will routinely be blocked or
          deleted in accordance with the statutory provisions.
        </Typography>
      </LegalSection>

      <LegalSection title="Rights of the data subject">
        <Typography paragraph>
          You shall at any time be entitled to obtain information about the data
          stored by the TIB, its origin and recipient and about the purpose of
          such data processing, as well as to rectification or erasure or
          restriction of processing or – to the extent that such processing is
          based on your consent – a right of withdrawal, possibly a right of
          objection and the right to data portability. Complaints may be lodged
          with the above-mentioned supervisory authority. You can contact us at
          any time for further questions on the subject of personal data.
        </Typography>
        <Typography paragraph>
          In detail, you have the following rights:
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
    </Container>
  );
};

export default DataProtection;
