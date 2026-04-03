import { useState } from 'react';
import { Modal, Button, Card, Row, Col, Badge, ListGroup, Form, Spinner, Alert } from 'react-bootstrap';
import { BsFileEarmark, BsDownload, BsChatDots, BsStar, BsStarFill } from 'react-icons/bs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { complaintService } from '@/services';
import type { Complaint } from '../../../api-types';

interface ComplaintDetailsProps {
  show: boolean;
  onHide: () => void;
  complaint: Complaint | null;
}

const ComplaintDetails = ({ show, onHide, complaint }: ComplaintDetailsProps) => {
  const queryClient = useQueryClient();
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [newComment, setNewComment] = useState('');

  // Mutation: Add comment
  const commentMutation = useMutation({
    mutationFn: (data: { complaintId: string; comment: string }) =>
      complaintService.addComment(data.complaintId, { comment: data.comment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.invalidateQueries({ queryKey: ['complaint', complaint?.complaintId] });
      toast.success('Comment added successfully');
      setNewComment('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add comment');
    },
  });

  // Mutation: Rate complaint
  const rateMutation = useMutation({
    mutationFn: (data: { complaintId: string; rating: number; feedback?: string }) =>
      complaintService.rateComplaint(data.complaintId, { rating: data.rating, feedback: data.feedback }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      toast.success('Thank you for your feedback!');
      setShowRatingDialog(false);
      setRating(0);
      setFeedback('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit rating');
    },
  });

  const handleAddComment = () => {
    if (!complaint || !newComment.trim()) {
      toast.warning('Please enter a comment');
      return;
    }

    commentMutation.mutate({
      complaintId: complaint.complaintId,
      comment: newComment.trim(),
    });
  };

  const handleSubmitRating = () => {
    if (!complaint) return;

    if (rating === 0) {
      toast.warning('Please select a rating');
      return;
    }

    rateMutation.mutate({
      complaintId: complaint.complaintId,
      rating,
      feedback: feedback.trim() || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: string } = {
      Open: 'primary',
      InProgress: 'info',
      OnHold: 'warning',
      Resolved: 'success',
      Closed: 'secondary',
      Reopened: 'danger',
    };
    return variants[status] || 'secondary';
  };

  const getUrgencyBadge = (urgency: string) => {
    const variants: { [key: string]: string } = {
      Low: 'secondary',
      Medium: 'info',
      High: 'warning',
      Critical: 'danger',
    };
    return variants[urgency] || 'secondary';
  };

  if (!complaint) return null;

  return (
    <>
      <Modal show={show && !showRatingDialog} onHide={onHide} size="lg">
        <Modal.Header closeButton className="bg-light">
          <Modal.Title>Complaint Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Header Info */}
          <Card className="mb-3">
            <Card.Body>
              <Row>
                <Col md={8}>
                  <div className="mb-2">
                    <code className="text-primary fs-6">{complaint.complaintNumber}</code>
                  </div>
                  <h5 className="mb-2">{complaint.subject}</h5>
                  <div className="d-flex gap-2 mb-2">
                    <Badge bg={getStatusBadge(complaint.status)}>{complaint.status}</Badge>
                    <Badge bg={getUrgencyBadge(complaint.urgency)}>{complaint.urgency}</Badge>
                    {complaint.slaBreached && (
                      <Badge bg="danger">SLA Breached</Badge>
                    )}
                    {complaint.isEscalated && (
                      <Badge bg="warning" text="dark">Escalated</Badge>
                    )}
                  </div>
                </Col>
                <Col md={4} className="text-end">
                  <small className="text-muted d-block">Raised on</small>
                  <div>{new Date(complaint.raisedAt).toLocaleDateString('en-IN')}</div>
                  <small className="text-muted">{new Date(complaint.raisedAt).toLocaleTimeString('en-IN')}</small>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Description */}
          <Card className="mb-3">
            <Card.Header className="bg-light">
              <strong>Description</strong>
            </Card.Header>
            <Card.Body>
              <p className="mb-2">{complaint.description}</p>
              {complaint.location && (
                <div className="text-muted small">
                  <strong>Location:</strong> {complaint.location}
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Category & Assignment */}
          <Row className="mb-3">
            <Col md={6}>
              <Card>
                <Card.Body>
                  <small className="text-muted">Category</small>
                  <div className="fw-semibold">{complaint.category?.name || 'N/A'}</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card>
                <Card.Body>
                  <small className="text-muted">Assigned To</small>
                  <div className="fw-semibold">{complaint.assignedTo || 'Not assigned yet'}</div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Attachments */}
          {complaint.attachments && complaint.attachments.length > 0 && (
            <Card className="mb-3">
              <Card.Header className="bg-light">
                <strong>Attachments ({complaint.attachments.length})</strong>
              </Card.Header>
              <ListGroup variant="flush">
                {complaint.attachments.map((attachment) => (
                  <ListGroup.Item
                    key={attachment.attachmentId}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <BsFileEarmark className="me-2" />
                      <span>{attachment.fileName}</span>
                      <Badge bg="secondary" className="ms-2">
                        {(attachment.fileSize / 1024).toFixed(0)} KB
                      </Badge>
                    </div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      as="a"
                      href={attachment.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <BsDownload />
                    </Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </Card>
          )}

          {/* Comments */}
          <Card className="mb-3">
            <Card.Header className="bg-light">
              <strong><BsChatDots className="me-2" />Comments</strong>
            </Card.Header>
            <Card.Body>
              {complaint.comments && complaint.comments.length > 0 ? (
                <div className="mb-3">
                  {complaint.comments.map((comment) => (
                    <div key={comment.commentId} className="mb-3 p-2 bg-light rounded">
                      <div className="small text-muted mb-1">
                        <strong>{comment.createdBy}</strong> · {new Date(comment.createdAt).toLocaleString('en-IN')}
                        {comment.commentType === 'Internal' && (
                          <Badge bg="warning" text="dark" className="ms-2">Internal</Badge>
                        )}
                      </div>
                      <div>{comment.content}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted mb-3">No comments yet</p>
              )}

              {/* Add Comment Form */}
              {complaint.status !== 'Closed' && (
                <div>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    disabled={commentMutation.isPending}
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    className="mt-2"
                    onClick={handleAddComment}
                    disabled={commentMutation.isPending || !newComment.trim()}
                  >
                    {commentMutation.isPending ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Adding...
                      </>
                    ) : (
                      'Add Comment'
                    )}
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Rating Section - Show if resolved/closed and not rated */}
          {(complaint.status === 'Resolved' || complaint.status === 'Closed') && !complaint.rating && (
            <Alert variant="success">
              <Alert.Heading className="h6">Give Your Feedback</Alert.Heading>
              <p className="mb-0">
                This complaint has been resolved. Please rate the resolution to help us improve our service.
              </p>
              <Button
                variant="success"
                size="sm"
                className="mt-2"
                onClick={() => setShowRatingDialog(true)}
              >
                Rate Now
              </Button>
            </Alert>
          )}

          {/* Show existing rating */}
          {complaint.rating && (
            <Card className="bg-success bg-opacity-10 border-success">
              <Card.Body>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <strong>Your Rating:</strong>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <BsStarFill
                      key={star}
                      className={star <= complaint.rating! ? 'text-warning' : 'text-muted'}
                    />
                  ))}
                </div>
                {complaint.feedback && (
                  <div>
                    <small className="text-muted">Feedback:</small>
                    <div>{complaint.feedback}</div>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Rating Dialog */}
      <Modal show={showRatingDialog} onHide={() => setShowRatingDialog(false)} centered>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>Rate This Resolution</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center mb-4">
            <p className="text-muted">How satisfied are you with the resolution?</p>
            <div className="d-flex justify-content-center gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <div
                  key={star}
                  onClick={() => setRating(star)}
                  style={{ cursor: 'pointer', fontSize: '2rem' }}
                >
                  {star <= rating ? (
                    <BsStarFill className="text-warning" />
                  ) : (
                    <BsStar className="text-muted" />
                  )}
                </div>
              ))}
            </div>
            {rating > 0 && (
              <Badge bg="warning" text="dark" className="fs-6">
                {rating} {rating === 1 ? 'Star' : 'Stars'}
              </Badge>
            )}
          </div>

          <Form.Group>
            <Form.Label>Additional Feedback (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Share your experience..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRatingDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={handleSubmitRating}
            disabled={rateMutation.isPending || rating === 0}
          >
            {rateMutation.isPending ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Submitting...
              </>
            ) : (
              'Submit Rating'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ComplaintDetails;
