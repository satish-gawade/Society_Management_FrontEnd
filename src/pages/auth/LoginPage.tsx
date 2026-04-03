import { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  BsShieldX, 
  BsExclamationTriangleFill, 
  BsShieldFillCheck,
  BsClockFill 
} from 'react-icons/bs';
import { useRequestOtp, useVerifyOtp } from '@/hooks/useAuthMutations';
import { useAuth } from '@/hooks/useAuth';

const mobileSchema = z.object({
  mobile: z
    .string()
    .min(1, 'Mobile number is required')
    .regex(/^[6-9]\d{9}$/, 'Enter a valid Indian mobile number (10 digits starting with 6-9)')
    .length(10, 'Mobile number must be exactly 10 digits'),
});

const otpSchema = z.object({
  otp: z
    .string()
    .min(1, 'OTP is required')
    .regex(/^\d{6}$/, 'OTP must be exactly 6 digits')
    .length(6, 'OTP must be exactly 6 digits'),
});

type MobileFormData = z.infer<typeof mobileSchema>;
type OtpFormData = z.infer<typeof otpSchema>;

const OTP_TIMER_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5; // Backend default

export default function LoginPage() {
  const { isAuthenticated } = useAuth();
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [mobile, setMobile] = useState('');
  const [timer, setTimer] = useState(0);
  const [lockoutTimer, setLockoutTimer] = useState(0);
  const [otpResponse, setOtpResponse] = useState<{
    remainingAttempts?: number;
    isLockedOut?: boolean;
    lockoutUntil?: string;
  }>({});

  const requestOtp = useRequestOtp();
  
  // Use verify OTP with callback to receive lockout info
  const verifyOtp = useVerifyOtp((lockoutInfo) => {
    setOtpResponse(lockoutInfo);
    
    // Start lockout countdown if locked out
    if (lockoutInfo.isLockedOut && lockoutInfo.lockoutUntil) {
      const lockoutTime = new Date(lockoutInfo.lockoutUntil).getTime();
      const now = Date.now();
      const secondsRemaining = Math.ceil((lockoutTime - now) / 1000);
      if (secondsRemaining > 0) {
        setLockoutTimer(secondsRemaining);
      }
    }
  });

  const mobileForm = useForm<MobileFormData>({
    resolver: zodResolver(mobileSchema),
    defaultValues: { mobile: '' },
    mode: 'onChange', // Enable real-time validation
  });

  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
    mode: 'onChange', // Enable real-time validation
  });

  // OTP resend countdown timer
  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutTimer <= 0) return;
    const interval = setInterval(() => {
      setLockoutTimer((prev) => {
        if (prev <= 1) {
          // Lockout expired, clear state
          setOtpResponse((curr) => ({ ...curr, isLockedOut: false, lockoutUntil: undefined }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutTimer]);

  const handleRequestOtp = useCallback(
    async (data: MobileFormData) => {
      const result = await requestOtp.mutateAsync({
        mobile: data.mobile,
        purpose: 'LOGIN',
      });

      if (result.success) {
        setMobile(data.mobile);
        setStep('otp');
        setTimer(OTP_TIMER_SECONDS);
      }

      setOtpResponse({
        remainingAttempts: result.remainingAttempts,
        isLockedOut: result.isLockedOut,
        lockoutUntil: result.lockoutUntil ?? undefined,
      });
    },
    [requestOtp],
  );

  const handleVerifyOtp = useCallback(
    async (data: OtpFormData) => {
      try {
        await verifyOtp.mutateAsync({
          mobile,
          otp: data.otp,
          deviceType: 'WEB',
        });
      } catch (error) {
        // Error is handled by the mutation's onError
        // Clear only the OTP input on failure
        otpForm.setValue('otp', '');
      }
    },
    [verifyOtp, mobile, otpForm],
  );

  const handleResendOtp = useCallback(async () => {
    const result = await requestOtp.mutateAsync({
      mobile,
      purpose: 'LOGIN',
    });
    if (result.success) {
      setTimer(OTP_TIMER_SECONDS);
      otpForm.reset();
    }
    setOtpResponse({
      remainingAttempts: result.remainingAttempts,
      isLockedOut: result.isLockedOut,
      lockoutUntil: result.lockoutUntil ?? undefined,
    });
  }, [requestOtp, mobile, otpForm]);

  const handleBackToMobile = useCallback(() => {
    setStep('mobile');
    otpForm.reset();
    setOtpResponse({});
    setLockoutTimer(0);
  }, [otpForm]);

  // Get alert variant based on remaining attempts
  const getAttemptAlertVariant = (remaining?: number): 'warning' | 'danger' | undefined => {
    if (remaining === undefined) return undefined;
    if (remaining <= 1) return 'danger';
    if (remaining <= 2) return 'warning';
    return undefined;
  };

  // Format lockout time remaining
  const formatLockoutTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const attemptVariant = getAttemptAlertVariant(otpResponse.remainingAttempts);

  return (
    <Container fluid className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <Row className="w-100 justify-content-center">
        <Col xs={11} sm={8} md={6} lg={4} xl={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <h3 className="fw-bold text-primary">Society Management</h3>
                <p className="text-muted">
                  {step === 'mobile'
                    ? 'Enter your mobile number to get started'
                    : `Enter the OTP sent to ${mobile}`}
                </p>
              </div>

              {/* Lockout Alert with Countdown */}
              {otpResponse.isLockedOut && (
                <Alert variant="danger" className="text-center">
                  <BsShieldX size={32} className="mb-2" />
                  <div className="fw-bold mb-2">Account Locked</div>
                  <div>
                    Too many failed attempts. Try again in:{' '}
                    {lockoutTimer > 0 ? (
                      <span className="fw-bold">{formatLockoutTime(lockoutTimer)}</span>
                    ) : otpResponse.lockoutUntil ? (
                      <span className="fw-bold">
                        {new Date(otpResponse.lockoutUntil).toLocaleTimeString()}
                      </span>
                    ) : (
                      'some time'
                    )}
                  </div>
                  {lockoutTimer > 0 && (
                    <ProgressBar 
                      variant="danger" 
                      now={100} 
                      animated 
                      className="mt-2"
                      style={{ height: '4px' }}
                    />
                  )}
                </Alert>
              )}

              {/* Attempt Warning (Only in OTP step) */}
              {step === 'otp' && !otpResponse.isLockedOut && attemptVariant && otpResponse.remainingAttempts !== undefined && (
                <Alert variant={attemptVariant} className="d-flex align-items-center gap-2">
                  <BsExclamationTriangleFill size={20} />
                  <div className="flex-grow-1">
                    <strong>
                      {otpResponse.remainingAttempts === 1 
                        ? 'Last attempt!' 
                        : `${otpResponse.remainingAttempts} attempts remaining`}
                    </strong>
                    <div className="small">
                      Account will be locked after {otpResponse.remainingAttempts} more failed {otpResponse.remainingAttempts === 1 ? 'attempt' : 'attempts'}.
                    </div>
                  </div>
                </Alert>
              )}

              {step === 'mobile' ? (
                <Form onSubmit={mobileForm.handleSubmit(handleRequestOtp)}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mobile Number</Form.Label>
                    <Form.Control
                      type="tel"
                      placeholder="Enter 10-digit mobile number"
                      maxLength={10}
                      autoFocus
                      isInvalid={!!mobileForm.formState.errors.mobile}
                      isValid={mobileForm.formState.touchedFields.mobile && !mobileForm.formState.errors.mobile}
                      {...mobileForm.register('mobile')}
                    />
                    <Form.Control.Feedback type="invalid">
                      {mobileForm.formState.errors.mobile?.message}
                    </Form.Control.Feedback>
                    <Form.Control.Feedback type="valid">
                      Valid mobile number
                    </Form.Control.Feedback>
                    <Form.Text className="text-muted">
                      Enter Indian mobile number (starts with 6, 7, 8, or 9)
                    </Form.Text>
                  </Form.Group>

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-100"
                    disabled={requestOtp.isPending || otpResponse.isLockedOut}
                  >
                    {requestOtp.isPending ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Sending OTP...
                      </>
                    ) : (
                      'Send OTP'
                    )}
                  </Button>
                </Form>
              ) : (
                <Form onSubmit={otpForm.handleSubmit(handleVerifyOtp)}>
                  <Form.Group className="mb-3">
                    <Form.Label>OTP</Form.Label>
                    <Form.Control
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      autoFocus
                      className="text-center fs-4 letter-spacing-3"
                      isInvalid={!!otpForm.formState.errors.otp}
                      isValid={otpForm.formState.touchedFields.otp && !otpForm.formState.errors.otp && otpForm.watch('otp')?.length === 6}
                      disabled={otpResponse.isLockedOut}
                      {...otpForm.register('otp')}
                    />
                    <Form.Control.Feedback type="invalid">
                      {otpForm.formState.errors.otp?.message}
                    </Form.Control.Feedback>
                    <Form.Control.Feedback type="valid">
                      OTP format is correct
                    </Form.Control.Feedback>
                    <Form.Text className="text-muted d-block text-center mt-2">
                      Enter the 6-digit code sent to your mobile
                    </Form.Text>
                  </Form.Group>

                  {/* Attempts Display */}
                  {!otpResponse.isLockedOut && otpResponse.remainingAttempts !== undefined && (
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <small className="text-muted d-flex align-items-center gap-1">
                        <BsShieldFillCheck 
                          className={
                            otpResponse.remainingAttempts <= 1 
                              ? 'text-danger' 
                              : otpResponse.remainingAttempts <= 2 
                              ? 'text-warning' 
                              : 'text-success'
                          }
                        />
                        {otpResponse.remainingAttempts} / {MAX_OTP_ATTEMPTS} attempts left
                      </small>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-100 mb-2"
                    disabled={verifyOtp.isPending || otpResponse.isLockedOut}
                  >
                    {verifyOtp.isPending ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Verifying...
                      </>
                    ) : (
                      'Verify & Login'
                    )}
                  </Button>

                  <div className="d-flex justify-content-between align-items-center">
                    <Button variant="link" size="sm" className="p-0" onClick={handleBackToMobile}>
                      Change Number
                    </Button>

                    <Button
                      variant="link"
                      size="sm"
                      className="p-0 d-flex align-items-center gap-1"
                      onClick={handleResendOtp}
                      disabled={timer > 0 || requestOtp.isPending || otpResponse.isLockedOut}
                    >
                      {timer > 0 ? (
                        <>
                          <BsClockFill size={12} />
                          Resend in {timer}s
                        </>
                      ) : (
                        'Resend OTP'
                      )}
                    </Button>
                  </div>
                </Form>
              )}

              <hr className="my-4" />

              <div className="text-center">
                <small className="text-muted">
                  Admin?{' '}
                  <Link to="/admin-login" className="text-decoration-none">
                    Login with password
                  </Link>
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
