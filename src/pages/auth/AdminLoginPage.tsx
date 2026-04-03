import { Container, Row, Col, Card, Form, Button, Spinner } from 'react-bootstrap';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAdminLogin } from '@/hooks/useAuthMutations';
import { useAuth } from '@/hooks/useAuth';

const loginSchema = z.object({
  username: z
    .string()
    .min(1, 'Username or email is required')
    .refine(
      (value) => {
        // Check if it's a valid email or a username (3+ alphanumeric/underscore/dot)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const usernameRegex = /^[a-zA-Z0-9._]{3,}$/;
        return emailRegex.test(value) || usernameRegex.test(value);
      },
      {
        message: 'Enter a valid email or username (min 3 characters, alphanumeric with . or _)',
      }
    ),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(50, 'Password must not exceed 50 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const { isAuthenticated } = useAuth();
  const adminLogin = useAdminLogin();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, touchedFields },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onChange', // Enable real-time validation
  });

  const onSubmit = async (data: LoginFormData) => {
    await adminLogin.mutateAsync({
      username: data.username,
      password: data.password,
      deviceType: 'WEB',
    });
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Container fluid className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <Row className="w-100 justify-content-center">
        <Col xs={11} sm={8} md={6} lg={4} xl={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <h3 className="fw-bold text-primary">Admin Login</h3>
                <p className="text-muted">Sign in with your admin credentials</p>
              </div>

              <Form onSubmit={handleSubmit(onSubmit)}>
                <Form.Group className="mb-3">
                  <Form.Label>Username / Email</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter username or email"
                    autoFocus
                    autoComplete="username"
                    isInvalid={!!errors.username}
                    isValid={touchedFields.username && !errors.username && !!watch('username')}
                    {...register('username')}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.username?.message}
                  </Form.Control.Feedback>
                  <Form.Control.Feedback type="valid">
                    Valid format
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Enter password (min 8 characters)"
                    autoComplete="current-password"
                    isInvalid={!!errors.password}
                    isValid={touchedFields.password && !errors.password && !!watch('password')}
                    {...register('password')}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password?.message}
                  </Form.Control.Feedback>
                  <Form.Control.Feedback type="valid">
                    Password meets requirements
                  </Form.Control.Feedback>
                </Form.Group>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={adminLogin.isPending}
                >
                  {adminLogin.isPending ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </Form>

              <hr className="my-4" />

              <div className="text-center">
                <small className="text-muted">
                  Resident?{' '}
                  <Link to="/login" className="text-decoration-none">
                    Login with OTP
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
