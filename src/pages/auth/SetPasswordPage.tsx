import { Container, Card, Form, Button, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BsShieldLock } from 'react-icons/bs';
import { useSetPassword } from '@/hooks/useSessionManagement';

const passwordSchema = z
  .object({
    currentPassword: z.string().optional(),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

export default function SetPasswordPage() {
  const setPassword = useSetPassword();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, touchedFields },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onChange', // Enable real-time validation
  });

  const onSubmit = async (data: PasswordFormData) => {
    await setPassword.mutateAsync({
      currentPassword: data.currentPassword || undefined,
      newPassword: data.newPassword,
      confirmPassword: data.confirmPassword,
    });
    reset();
  };

  return (
    <Container fluid>
      <div className="d-flex align-items-center gap-2 mb-4">
        <BsShieldLock size={24} className="text-primary" />
        <h4 className="mb-0">Set / Change Password</h4>
      </div>

      <Card className="border-0 shadow-sm" style={{ maxWidth: 500 }}>
        <Card.Body className="p-4">
          <Form onSubmit={handleSubmit(onSubmit)}>
            <Form.Group className="mb-3">
              <Form.Label>Current Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Leave blank if setting for the first time"
                isInvalid={!!errors.currentPassword}
                {...register('currentPassword')}
              />
              <Form.Text className="text-muted">
                Optional — leave blank if you haven't set a password yet.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter new password"
                autoComplete="new-password"
                isInvalid={!!errors.newPassword}
                isValid={touchedFields.newPassword && !errors.newPassword && !!watch('newPassword')}
                {...register('newPassword')}
              />
              <Form.Control.Feedback type="invalid">
                {errors.newPassword?.message}
              </Form.Control.Feedback>
              <Form.Control.Feedback type="valid">
                Password meets all requirements
              </Form.Control.Feedback>
              <Form.Text className="text-muted">
                Min 8 chars, with uppercase, lowercase, number, and special character.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Confirm new password"
                autoComplete="new-password"
                isInvalid={!!errors.confirmPassword}
                isValid={touchedFields.confirmPassword && !errors.confirmPassword && !!watch('confirmPassword')}
                {...register('confirmPassword')}
              />
              <Form.Control.Feedback type="invalid">
                {errors.confirmPassword?.message}
              </Form.Control.Feedback>
              <Form.Control.Feedback type="valid">
                Passwords match
              </Form.Control.Feedback>
            </Form.Group>

            <Button
              type="submit"
              variant="primary"
              className="w-100"
              disabled={setPassword.isPending}
            >
              {setPassword.isPending ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Setting Password...
                </>
              ) : (
                'Set Password'
              )}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
