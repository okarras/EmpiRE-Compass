import { Fragment } from 'react';
import { Link, Typography } from '@mui/material';

const ContactAddress = ({
  lines,
  phone,
  email,
}: {
  lines: string[];
  phone?: string;
  email?: string;
}) => (
  <Typography component="address" sx={{ fontStyle: 'normal', mb: 2 }}>
    {lines.map((line) => (
      <Fragment key={line}>
        {line}
        <br />
      </Fragment>
    ))}
    {phone && (
      <>
        Phone: {phone}
        <br />
      </>
    )}
    {email && (
      <>
        Email: <Link href={`mailto:${email}`}>{email}</Link>
      </>
    )}
  </Typography>
);

export default ContactAddress;
