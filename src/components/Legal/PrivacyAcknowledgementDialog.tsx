import { useState } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Link,
  Typography,
} from '@mui/material';
import { useParams } from 'react-router-dom';
import { useAuthData } from '../../auth/useAuthData';
import { getKeycloakToken } from '../../auth/keycloakStore';
import { acknowledgePrivacy } from '../../services/backendApi/users';
import { PRIVACY_POLICY_VERSION } from '../../constants/privacy';

/**
 * Asks logged-in users to acknowledge the data protection information before
 * using EmpiRE-Compass (TIB guideline for websites with user registration,
 * legal basis Art. 6(1)(b) GDPR). The checkbox is unchecked by default and the
 * acknowledgement is stored per user with a timestamp by the backend. Users are
 * asked again whenever PRIVACY_POLICY_VERSION changes.
 */
const PrivacyAcknowledgementDialog = () => {
  const { user, isAuthenticated, logout } = useAuthData();
  const { templateId = 'R186491' } = useParams();
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [acknowledgedVersion, setAcknowledgedVersion] = useState<string>();
  const [error, setError] = useState<string | null>(null);

  const open =
    isAuthenticated &&
    !!user &&
    user.privacy_policy_version !== PRIVACY_POLICY_VERSION &&
    acknowledgedVersion !== PRIVACY_POLICY_VERSION;

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await acknowledgePrivacy(
        PRIVACY_POLICY_VERSION,
        getKeycloakToken() ?? undefined
      );
      setAcknowledgedVersion(PRIVACY_POLICY_VERSION);
    } catch (err) {
      console.error('Failed to record privacy acknowledgement:', err);
      setError('Your confirmation could not be saved. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const legalLink = (path: string, label: string) => (
    <Link
      href={`/${templateId}/${path}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
    </Link>
  );

  return (
    <Dialog
      open={open}
      aria-labelledby="privacy-ack-title"
      disableEscapeKeyDown
      maxWidth="sm"
    >
      <DialogTitle id="privacy-ack-title">
        Data protection information
      </DialogTitle>
      <DialogContent>
        <Typography paragraph>
          You are logged in to EmpiRE-Compass with your ORKG account. To provide
          functions that require a login, the TIB stores your ORKG user ID,
          e-mail address and display name. Please read the information on how
          your personal data is processed.
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
          }
          label={
            <Typography>
              I acknowledge the information regarding the processing of personal
              data as set out in the{' '}
              {legalLink('data-protection', 'Data Protection Declaration')} and
              the{' '}
              {legalLink(
                'data-protection/info-sheet',
                'Data Protection Information Sheet'
              )}
              .
            </Typography>
          }
        />
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={logout} color="inherit">
          Log out
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={!checked || submitting}
        >
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PrivacyAcknowledgementDialog;
