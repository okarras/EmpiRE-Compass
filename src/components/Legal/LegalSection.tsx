import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

const LegalSection = ({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: ReactNode;
}) => (
  <Box component="section" id={id} sx={{ mb: 4, scrollMarginTop: 80 }}>
    <Typography variant="h5" component="h2" sx={{ mb: 1.5, fontWeight: 600 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

export default LegalSection;
