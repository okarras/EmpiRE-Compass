import { Container, Typography, Link } from '@mui/material';
import LegalSection from '../components/Legal/LegalSection';

// Imprint text provided by the TIB legal department for EmpiRE-Compass. It is
// rendered on this site (not linked to tib.eu) so it is clear that it applies
// to this website. Do not reword it; change it only when TIB provides a new
// version.

const MailLink = ({ address }: { address: string }) => (
  <Link href={`mailto:${address}`}>{address}</Link>
);

const Imprint = () => (
  <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
    <Typography variant="h4" component="h1" sx={{ mb: 3, fontWeight: 700 }}>
      Imprint
    </Typography>

    <Typography paragraph>
      Imprint for this website – also serves as provider identification
      according to § 5 Digitale Dienste Gesetz (DDG)
    </Typography>

    <LegalSection title="Provider">
      <Typography component="address" sx={{ fontStyle: 'normal' }}>
        Technische Informationsbibliothek (TIB)
        <br />
        Welfengarten 1 B, 30167 Hannover
        <br />
        Postfach 6080, 30060 Hannover
      </Typography>
    </LegalSection>

    <LegalSection title="Authorised Representative">
      <Typography paragraph>Prof. Dr. Sören Auer (Director of TIB)</Typography>
      <Typography paragraph>
        Technische Informationsbibliothek (TIB) is a foundation of public law of
        the state of Lower Saxony.
      </Typography>
    </LegalSection>

    <LegalSection title="Responsible Supervisory Authority">
      <Typography paragraph>
        Ministry for Science and Culture of Lower Saxony
      </Typography>
    </LegalSection>

    <LegalSection title="Contact">
      <Typography>Phone: +49 511 762-8989 or +49 511 762-2268</Typography>
      <Typography paragraph>
        Email: <MailLink address="customerservice@tib.eu" /> or{' '}
        <MailLink address="information@tib.eu" />
      </Typography>
    </LegalSection>

    <LegalSection title="VAT (sales tax) registration number">
      <Typography paragraph>DE 214931803</Typography>
    </LegalSection>

    <LegalSection title="Editorial Office">
      <Typography paragraph>
        Responsible for the content according to § 18 Abs. 2 MStV:
      </Typography>
      <Typography>
        Dr. Sandra Niemeyer; email:{' '}
        <MailLink address="sandra.niemeyer@tib.eu" />
      </Typography>
      <Typography paragraph>
        Michael Hohlfeld; email: <MailLink address="michael.hohlfeld@tib.eu" />
      </Typography>
    </LegalSection>

    <LegalSection title="Copyright">
      <Typography paragraph>
        The layout of this website is protected under copyright, as are the
        graphics and all other contents contained in the website.
      </Typography>
    </LegalSection>
  </Container>
);

export default Imprint;
