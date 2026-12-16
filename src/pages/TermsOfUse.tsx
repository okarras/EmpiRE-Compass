import { Box, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import type { ReactNode } from 'react';
import LegalSection from '../components/Legal/LegalSection';

// Special conditions of use for EmpiRE-Compass. Structure follows the ORKG
// Terms of Use (https://orkg.org/page/terms-of-use), adapted to the functions
// EmpiRE-Compass offers. They supplement the general TIB Terms of Use.
// Update TERMS_STATUS whenever the conditions change.
const TERMS_STATUS = 'December 2026';
const TIB_TERMS_URL = 'https://www.tib.eu/en/service/terms-of-use';
const CC0_URL = 'https://creativecommons.org/publicdomain/zero/1.0/deed.en';

const Clauses = ({ items }: { items: ReactNode[] }) => (
  <Box component="ol" sx={{ pl: 3, mt: 0 }}>
    {items.map((item, i) => (
      <li key={i}>
        <Typography paragraph>{item}</Typography>
      </li>
    ))}
  </Box>
);

const ExternalLink = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <Link href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </Link>
);

const TermsOfUse = () => {
  const { templateId = 'R186491' } = useParams();
  const internal = (path: string, label: string) => (
    <Link component={RouterLink} to={`/${templateId}/${path}`}>
      {label}
    </Link>
  );

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1, fontWeight: 700 }}>
        Terms of Use
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Status: {TERMS_STATUS}
      </Typography>

      <Typography paragraph>
        The <ExternalLink href={TIB_TERMS_URL}>TIB Terms of Use</ExternalLink>{' '}
        apply to the use of EmpiRE-Compass, supplemented by the following
        special conditions. EmpiRE-Compass is provided by the Technische
        Informationsbibliothek (TIB); for full provider details see the{' '}
        {internal('imprint', 'imprint')}.
      </Typography>

      <LegalSection title="1. Scope of application">
        <Clauses
          items={[
            'These special conditions govern the use of EmpiRE-Compass and the rights and obligations of registered users and the TIB, in addition to the TIB Terms of Use.',
            'EmpiRE-Compass is a dashboard for exploring, analysing and discussing the state and evolution of empirical research in Requirements Engineering. It is based on research data from the Open Research Knowledge Graph (ORKG). Access to EmpiRE-Compass is free of charge.',
          ]}
        />
      </LegalSection>

      <LegalSection title="2. Registration and login">
        <Clauses
          items={[
            'Viewing the dashboards, statistics, questions and community content, and using the AI functions, is possible without an account.',
            'Some functions require a login: saving and sharing community questions, liking community questions, rating AI-generated results, and submitting contributions. Login uses an ORKG account; registering an ORKG account is subject to the ORKG Terms of Use and Data Protection Declaration.',
            'There is no right to use the functions that require a login. The TIB may refuse or terminate access to them.',
            <>
              By using the functions that require a login, users accept these
              special conditions. Information on the processing of personal data
              is given in the{' '}
              {internal('data-protection', 'Data Protection Declaration')}.
            </>,
            'Users must keep their login credentials secret and must not give third parties access to their account.',
            'The TIB may block a user’s access to the functions that require a login for good cause, in particular if the user violates these special conditions, if the TIB is legally obliged to do so, or if there are concrete indications that the user will violate them in future.',
            'Users may at any time request in text form that the TIB deletes the data stored about them in EmpiRE-Compass. Community questions and contributions that have already been published remain available; on request, they are shown without the user’s name.',
          ]}
        />
      </LegalSection>

      <LegalSection title="3. Obligations of users">
        <Clauses
          items={[
            'Users warrant that the content they publish via EmpiRE-Compass (in particular community questions, comments and contributions) does not infringe the rights of third parties, and that they have the consent of any co-authors.',
            'Content must be lawful and must not be offensive, discriminatory, racist, pornographic or extremist.',
            'Users must not enter personal data of third parties or confidential information into the AI functions. Users who enter their own API key for an AI provider are responsible for its use and for complying with that provider’s terms.',
            'Users must inform the TIB immediately if they become aware of content that violates these special conditions.',
            'Users indemnify the TIB against all claims of third parties arising from content they have published, including reasonable costs of legal defence.',
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Functions of EmpiRE-Compass">
        <Clauses
          items={[
            'Anyone can view and reuse the content of EmpiRE-Compass. The research data originates from the ORKG and is subject to the ORKG’s licence terms.',
            'Community questions shared by registered users are visible to all visitors, together with the ORKG display name of the user who shared them.',
            'Contributions are reviewed by the EmpiRE-Compass team before they are added to the EmpiRE-Compass data and the ORKG.',
            'Answers, queries and charts generated by the AI functions are created automatically. They may be incomplete or wrong and must be checked before being relied upon.',
            'The source code of EmpiRE-Compass is available under the MIT License.',
          ]}
        />
      </LegalSection>

      <LegalSection title="5. Rights and obligations of the TIB">
        <Clauses
          items={[
            <>
              Registered users grant the TIB the right to use the content they
              create in EmpiRE-Compass under the{' '}
              <ExternalLink href={CC0_URL}>
                Creative Commons CC0 1.0 Universal Public Domain Dedication
              </ExternalLink>
              . Contributions added to the ORKG are published there under CC0
              1.0.
            </>,
            'The TIB does not guarantee that EmpiRE-Compass is available without interruption, unchanged, free of errors or up to date, and accepts no liability for decisions based on its content, including AI-generated results.',
            'The TIB may change the functions of EmpiRE-Compass and these special conditions. Changes to these special conditions are announced on this page; continued use of the functions that require a login after the change constitutes acceptance.',
            'The TIB may discontinue EmpiRE-Compass and delete its content, but is not obliged to do so.',
            'The TIB may remove content that does not meet scientific quality standards or the purpose of EmpiRE-Compass without prior notice.',
            'The TIB is liable only for intent and gross negligence. This does not apply to damage resulting from injury to life, body or health.',
            'The TIB is not liable for misuse of login credentials by third parties.',
            'The limitations of liability also apply to the TIB’s executives, legal representatives and vicarious agents.',
            'If there are concrete indications of a violation of these special conditions or of the law, the TIB may delete content, restrict use or block users, taking into account the user’s legitimate interests.',
          ]}
        />
      </LegalSection>

      <LegalSection title="6. Miscellaneous">
        <Clauses
          items={[
            'The law of the Federal Republic of Germany applies.',
            'The place of jurisdiction is Hannover.',
            'In the event of disputes, the TIB will seek an amicable settlement.',
          ]}
        />
      </LegalSection>
    </Container>
  );
};

export default TermsOfUse;
