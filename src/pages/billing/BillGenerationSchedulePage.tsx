import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Badge,
  Spinner,
  Alert,
  ProgressBar,
  Modal,
  Form,
  Tabs,
  Tab,
} from 'react-bootstrap';
import {
  BsClock,
  BsPlay,
  BsCheck,
  BsX,
  BsExclamationCircle,
  BsCalendar3,
  BsArrowRepeat,
  BsFileEarmarkText,
} from 'react-icons/bs';
import { toast } from 'react-toastify';
import { scheduledJobService } from '@/services';
import type { ScheduledJobRun } from '../../../api-types';
import { useAuth } from '@/hooks/useAuth';

export default function BillGenerationSchedulePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showTriggerModal, setShowTriggerModal] = useState(false);
  const [selectedJobRun, setSelectedJobRun] = useState<ScheduledJobRun | null>(null);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('upcoming');

  const societyId = user?.societyId || '';

  // Fetch job statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['job-statistics', societyId],
    queryFn: () => scheduledJobService.getJobStatistics(societyId),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch upcoming jobs
  const { data: upcomingJobs, isLoading: upcomingLoading } = useQuery({
    queryKey: ['upcoming-jobs', societyId],
    queryFn: () => scheduledJobService.getUpcomingJobs(societyId),
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch job runs history
  const { data: jobRunsData, isLoading: runsLoading } = useQuery({
    queryKey: ['job-runs', societyId],
    queryFn: () =>
      scheduledJobService.getJobRuns({
        societyId,
        jobType: 'BillGeneration',
        page: 1,
        limit: 20,
      }),
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  // Trigger bill generation mutation
  const triggerMutation = useMutation({
    mutationFn: scheduledJobService.triggerBillGeneration,
    onSuccess: (data) => {
      toast.success(`Bill generation job started: ${data.jobRunId}`);
      queryClient.invalidateQueries({ queryKey: ['job-runs'] });
      queryClient.invalidateQueries({ queryKey: ['job-statistics'] });
      setShowTriggerModal(false);
    },
    onError: (error: Error) => {
      toast.error(`Failed to trigger job: ${error.message}`);
    },
  });

  // Cancel job mutation
  const cancelMutation = useMutation({
    mutationFn: scheduledJobService.cancelJob,
    onSuccess: () => {
      toast.success('Job cancelled successfully');
      queryClient.invalidateQueries({ queryKey: ['job-runs'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to cancel job: ${error.message}`);
    },
  });

  // Retry job mutation
  const retryMutation = useMutation({
    mutationFn: scheduledJobService.retryJob,
    onSuccess: () => {
      toast.success('Job retry initiated');
      queryClient.invalidateQueries({ queryKey: ['job-runs'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to retry job: ${error.message}`);
    },
  });

  const handleTriggerJob = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const data = {
      societyId,
      periodStart: formData.get('periodStart') as string,
      periodEnd: formData.get('periodEnd') as string,
      dueDate: formData.get('dueDate') as string,
      sendNotifications: formData.get('sendNotifications') === 'on',
      generatePdf: formData.get('generatePdf') === 'on',
    };

    triggerMutation.mutate(data);
  };

  const handleViewLogs = async (jobRun: ScheduledJobRun) => {
    setSelectedJobRun(jobRun);
    setShowLogsModal(true);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      Completed: 'success',
      Running: 'primary',
      Failed: 'danger',
      Queued: 'warning',
      Cancelled: 'secondary',
      PartialSuccess: 'warning',
    };
    return variants[status] || 'secondary';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <BsCheck className="me-1" />;
      case 'Running':
        return <Spinner animation="border" size="sm" className="me-1" />;
      case 'Failed':
        return <BsX className="me-1" />;
      case 'Queued':
        return <BsClock className="me-1" />;
      default:
        return null;
    }
  };

  const formatDuration = (milliseconds?: number) => {
    if (!milliseconds) return '-';
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  // Get default dates for current month
  const getDefaultDates = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    return {
      periodStart: new Date(year, month, 1).toISOString().split('T')[0],
      periodEnd: new Date(year, month + 1, 0).toISOString().split('T')[0],
      dueDate: new Date(year, month, 10).toISOString().split('T')[0],
    };
  };

  const defaultDates = getDefaultDates();

  return (
    <Container fluid className="py-4">
      {/* Page Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-2">
                <BsClock className="me-2" />
                Automated Bill Generation
              </h2>
              <p className="text-muted mb-0">
                Monitor and manage scheduled monthly bill generation jobs
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => setShowTriggerModal(true)}
              disabled={triggerMutation.isPending}
            >
              <BsPlay className="me-1" />
              Trigger Manual Run
            </Button>
          </div>
        </Col>
      </Row>

      {/* Statistics Cards */}
      {!statsLoading && stats && (
        <Row className="mb-4">
          <Col md={3}>
            <Card className="border-start border-4 border-primary">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Active Jobs</div>
                    <h3 className="mb-0">{stats.activeJobs}</h3>
                    <small className="text-muted">
                      {stats.totalJobsConfigured} total configured
                    </small>
                  </div>
                  <BsClock className="fs-1 text-primary opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-success">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Success Rate (30d)</div>
                    <h3 className="mb-0">{stats.successRateLast30Days.toFixed(1)}%</h3>
                    <small className="text-muted">
                      {stats.totalRunsLast30Days} total runs
                    </small>
                  </div>
                  <BsCheck className="fs-1 text-success opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-info">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Avg Duration (30d)</div>
                    <h3 className="mb-0">
                      {formatDuration(stats.averageDurationLast30Days)}
                    </h3>
                    <small className="text-muted">per job execution</small>
                  </div>
                  <BsArrowRepeat className="fs-1 text-info opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-start border-4 border-warning">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Next Scheduled</div>
                    {stats.nextScheduledRun ? (
                      <>
                        <div className="fw-semibold small">
                          {stats.nextScheduledRun.jobName}
                        </div>
                        <small className="text-muted">
                          {new Date(stats.nextScheduledRun.scheduledTime).toLocaleString()}
                        </small>
                      </>
                    ) : (
                      <div className="text-muted small">No scheduled jobs</div>
                    )}
                  </div>
                  <BsCalendar3 className="fs-1 text-warning opacity-50" />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Tabs */}
      <Card>
        <Card.Body>
          <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'upcoming')}>
            {/* Upcoming Jobs Tab */}
            <Tab eventKey="upcoming" title="Upcoming Jobs">
              {upcomingLoading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                </div>
              ) : upcomingJobs && upcomingJobs.length > 0 ? (
                <div className="mt-3">
                  <Table hover className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Job Name</th>
                        <th>Type</th>
                        <th>Next Run</th>
                        <th>Schedule</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingJobs.map((job) => (
                        <tr key={job.jobConfigId}>
                          <td>
                            <strong>{job.jobName}</strong>
                          </td>
                          <td>
                            <Badge bg="info" className="text-dark">
                              {job.jobType}
                            </Badge>
                          </td>
                          <td>{new Date(job.nextRunAt).toLocaleString()}</td>
                          <td>
                            <code className="small">{job.cronExpression}</code>
                          </td>
                          <td>
                            <Badge bg={job.isEnabled ? 'success' : 'secondary'}>
                              {job.isEnabled ? 'Enabled' : 'Disabled'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-5 text-muted">
                  <BsCalendar3 className="fs-1 mb-3 opacity-50" />
                  <p>No upcoming scheduled jobs</p>
                </div>
              )}
            </Tab>

            {/* Execution History Tab */}
            <Tab eventKey="history" title="Execution History">
              {runsLoading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                </div>
              ) : jobRunsData && jobRunsData.runs.length > 0 ? (
                <div className="mt-3">
                  <div className="table-responsive">
                    <Table hover className="align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Job Name</th>
                          <th>Trigger</th>
                          <th>Started</th>
                          <th>Duration</th>
                          <th>Records Processed</th>
                          <th>Status</th>
                          <th className="text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {jobRunsData.runs.map((run) => (
                          <tr key={run.jobRunId}>
                            <td>
                              <strong>{run.jobName}</strong>
                              {run.societyId && (
                                <div className="small text-muted">
                                  Society ID: {run.societyId}
                                </div>
                              )}
                            </td>
                            <td>
                              <Badge bg={run.triggerType === 'Scheduled' ? 'primary' : 'warning'}>
                                {run.triggerType}
                              </Badge>
                            </td>
                            <td>
                              {run.startedAt ? (
                                <div className="small">
                                  {new Date(run.startedAt).toLocaleString()}
                                </div>
                              ) : (
                                <span className="text-muted">Not started</span>
                              )}
                            </td>
                            <td>{formatDuration(run.duration)}</td>
                            <td>
                              <div className="small">
                                <div className="text-success">
                                  ✓ {run.recordsSucceeded} succeeded
                                </div>
                                {run.recordsFailed > 0 && (
                                  <div className="text-danger">
                                    ✗ {run.recordsFailed} failed
                                  </div>
                                )}
                              </div>
                            </td>
                            <td>
                              <Badge bg={getStatusBadge(run.status)}>
                                {getStatusIcon(run.status)}
                                {run.status}
                              </Badge>
                              {run.status === 'Running' && run.recordsProcessed > 0 && (
                                <ProgressBar
                                  animated
                                  now={
                                    (run.recordsProcessed /
                                      (run.recordsProcessed + run.recordsSucceeded)) *
                                    100
                                  }
                                  className="mt-1"
                                  style={{ height: '4px' }}
                                />
                              )}
                            </td>
                            <td className="text-center">
                              <Button
                                variant="link"
                                size="sm"
                                className="p-0 me-2"
                                onClick={() => handleViewLogs(run)}
                                title="View Logs"
                              >
                                <BsFileEarmarkText />
                              </Button>
                              {run.status === 'Failed' && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="p-0 me-2"
                                  onClick={() => retryMutation.mutate(run.jobRunId)}
                                  title="Retry"
                                  disabled={retryMutation.isPending}
                                >
                                  <BsArrowRepeat />
                                </Button>
                              )}
                              {run.status === 'Running' && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="p-0 text-danger"
                                  onClick={() => cancelMutation.mutate(run.jobRunId)}
                                  title="Cancel"
                                  disabled={cancelMutation.isPending}
                                >
                                  <BsX />
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-5 text-muted">
                  <BsFileEarmarkText className="fs-1 mb-3 opacity-50" />
                  <p>No job execution history found</p>
                </div>
              )}
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {/* Recent Failures Alert */}
      {stats && stats.recentFailures.length > 0 && (
        <Alert variant="danger" className="mt-3">
          <Alert.Heading className="h6">
            <BsExclamationCircle className="me-2" />
            Recent Failures ({stats.recentFailures.length})
          </Alert.Heading>
          <ul className="mb-0 small">
            {stats.recentFailures.map((failure) => (
              <li key={failure.jobRunId}>
                <strong>{failure.jobName}</strong> failed at{' '}
                {new Date(failure.failedAt).toLocaleString()}: {failure.errorMessage}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      {/* Trigger Job Modal */}
      <Modal show={showTriggerModal} onHide={() => setShowTriggerModal(false)}>
        <Form onSubmit={handleTriggerJob}>
          <Modal.Header closeButton>
            <Modal.Title>Trigger Bill Generation</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Alert variant="info" className="small">
              <BsExclamationCircle className="me-1" />
              This will manually trigger the Azure Function to generate bills for the specified
              period. The job will run asynchronously.
            </Alert>

            <Row className="g-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Period Start *</Form.Label>
                  <Form.Control
                    type="date"
                    name="periodStart"
                    defaultValue={defaultDates.periodStart}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group>
                  <Form.Label>Period End *</Form.Label>
                  <Form.Control
                    type="date"
                    name="periodEnd"
                    defaultValue={defaultDates.periodEnd}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group>
                  <Form.Label>Due Date *</Form.Label>
                  <Form.Control
                    type="date"
                    name="dueDate"
                    defaultValue={defaultDates.dueDate}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Check
                  type="checkbox"
                  name="sendNotifications"
                  label="Send notifications to residents"
                  defaultChecked
                />
              </Col>

              <Col md={12}>
                <Form.Check
                  type="checkbox"
                  name="generatePdf"
                  label="Generate PDF invoices"
                  defaultChecked
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowTriggerModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={triggerMutation.isPending}>
              {triggerMutation.isPending ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Triggering...
                </>
              ) : (
                <>
                  <BsPlay className="me-1" />
                  Trigger Job
                </>
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Logs Modal */}
      <Modal show={showLogsModal} onHide={() => setShowLogsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Job Execution Logs</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedJobRun && (
            <>
              <div className="mb-3">
                <strong>Job:</strong> {selectedJobRun.jobName}
                <br />
                <strong>Status:</strong>{' '}
                <Badge bg={getStatusBadge(selectedJobRun.status)}>
                  {selectedJobRun.status}
                </Badge>
                <br />
                <strong>Started:</strong>{' '}
                {selectedJobRun.startedAt
                  ? new Date(selectedJobRun.startedAt).toLocaleString()
                  : 'Not started'}
                <br />
                <strong>Duration:</strong> {formatDuration(selectedJobRun.duration)}
              </div>
              <hr />
              <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                <pre className="bg-dark text-white p-3 rounded small">
                  {selectedJobRun.logs || 'No logs available'}
                  {selectedJobRun.errorMessage && (
                    <>
                      {'\n\n'}
                      <span className="text-danger">
                        ERROR: {selectedJobRun.errorMessage}
                      </span>
                    </>
                  )}
                </pre>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLogsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
