import { Box, Typography, Divider, Link } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';

// Legal links required on every TIB-operated website (TIB Justiziariat,
// "Rechtliche Anforderungen an Webseiten der TIB"). The data protection
// declaration and accessibility statement must be specific to this website, so
// they are served by the app itself.
const LEGAL_LINKS: { label: string; href?: string; internalPath?: string }[] = [
  { label: 'Terms of Use', href: 'https://www.tib.eu/en/terms-of-use' },
  { label: 'Data Protection', internalPath: 'data-protection' },
  { label: 'Accessibility Statement', internalPath: 'accessibility-statement' },
  { label: 'Imprint', href: 'https://www.tib.eu/en/imprint' },
];

const linkSx = {
  color: 'text.secondary',
  textDecoration: 'none',
  '&:hover': { textDecoration: 'underline', color: 'text.primary' },
};

const Footer = () => {
  const { templateId = 'R186491' } = useParams();

  return (
    <Box
      component="footer"
      sx={{
        mt: { xs: 6, sm: 8, md: 10 },
        pt: { xs: 3, sm: 4 },
        pb: { xs: 2, sm: 3 },
        width: '100%',
      }}
    >
      <Divider sx={{ mb: { xs: 2, sm: 3 } }} />
      <Box
        component="nav"
        aria-label="Legal information"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 2,
          rowGap: 1,
          mb: 1.5,
          px: 2,
          fontSize: { xs: '0.875rem', sm: '0.9375rem' },
        }}
      >
        {LEGAL_LINKS.map(({ label, href, internalPath }) =>
          internalPath ? (
            <Link
              key={label}
              component={RouterLink}
              to={`/${templateId}/${internalPath}`}
              sx={linkSx}
            >
              {label}
            </Link>
          ) : (
            <Link
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              sx={linkSx}
            >
              {label}
            </Link>
          )
        )}
      </Box>
      <Typography
        variant="body2"
        align="center"
        sx={{
          color: 'text.secondary',
          fontSize: { xs: '0.875rem', sm: '0.9375rem' },
        }}
      >
        © 2025 EmpiRE-Compass – Advancing Open Science in RE
      </Typography>
    </Box>
  );
};

export default Footer;
