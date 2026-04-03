import { useState, useRef } from 'react';
import { Modal, Button, Form, Alert, ProgressBar, Table, Badge } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BsUpload, BsDownload, BsFileEarmarkSpreadsheet, BsCheckCircle, BsXCircle } from 'react-icons/bs';
import { toast } from 'react-toastify';
import { userService } from '@/services';
import type { ImportUsersResponse } from '@/services/userService';
import { useAuth } from '@/hooks/useAuth';

interface UserImportModalProps {
  show: boolean;
  onHide: () => void;
}

export default function UserImportModal({ show, onHide }: UserImportModalProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<ImportUsersResponse | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Mutation for importing users
  const importMutation = useMutation({
    mutationFn: (file: File) => userService.importUsers(file, user?.societyId ? parseInt(user.societyId) : undefined),
    onMutate: () => {
      setIsUploading(true);
      setImportResult(null);
    },
    onSuccess: (data) => {
      setIsUploading(false);
      setImportResult(data);
      
      if (data.success > 0) {
        toast.success(`Successfully imported ${data.success} user(s)!`);
        queryClient.invalidateQueries({ queryKey: ['users'] });
      }
      
      if (data.failed > 0) {
        toast.warning(`${data.failed} user(s) failed to import. Check details below.`);
      }
      
      // Clear file selection
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    onError: (error: any) => {
      setIsUploading(false);
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to import users';
      toast.error(errorMessage);
    },
  });

  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ];
      
      if (!validTypes.includes(file.type) && !file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
        toast.error('Please select a valid CSV or Excel file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      setSelectedFile(file);
      setImportResult(null);
    }
  };

  // Handle file upload
  const handleUpload = () => {
    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }

    importMutation.mutate(selectedFile);
  };

  // Handle template download
  const handleDownloadTemplate = async () => {
    try {
      const blob = await userService.downloadImportTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'user-import-template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Template downloaded successfully');
    } catch (error) {
      toast.error('Failed to download template');
    }
  };

  // Handle modal close
  const handleClose = () => {
    setSelectedFile(null);
    setImportResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <BsUpload className="me-2" />
          Import Users
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {/* Instructions */}
        <Alert variant="info">
          <Alert.Heading className="h6">How to Import Users</Alert.Heading>
          <ol className="mb-0 ps-3">
            <li>Download the CSV template using the button below</li>
            <li>Fill in user details (username, email, mobile, fullName, role)</li>
            <li>Upload the completed CSV file</li>
            <li>Review the import results</li>
          </ol>
        </Alert>

        {/* Download Template Button */}
        <div className="mb-4 text-center">
          <Button variant="outline-primary" onClick={handleDownloadTemplate}>
            <BsDownload className="me-2" />
            Download CSV Template
          </Button>
        </div>

        <hr />

        {/* File Upload Section */}
        <Form.Group className="mb-3">
          <Form.Label>
            <BsFileEarmarkSpreadsheet className="me-2" />
            Select CSV/Excel File
          </Form.Label>
          <Form.Control
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <Form.Text className="text-muted">
            Accepted formats: CSV, XLSX, XLS (Max size: 5MB)
          </Form.Text>
        </Form.Group>

        {/* Selected File Info */}
        {selectedFile && (
          <Alert variant="success" className="d-flex align-items-center justify-content-between">
            <div>
              <BsCheckCircle className="me-2" />
              <strong>{selectedFile.name}</strong>
              <span className="text-muted ms-2">
                ({(selectedFile.size / 1024).toFixed(2)} KB)
              </span>
            </div>
          </Alert>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <div className="mb-3">
            <ProgressBar animated now={100} label="Uploading and processing..." />
          </div>
        )}

        {/* Import Results */}
        {importResult && (
          <div className="mt-4">
            <h6 className="mb-3">Import Results</h6>
            
            {/* Summary Cards */}
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <div className="border rounded p-3 text-center bg-light">
                  <div className="h3 mb-1">{importResult.total}</div>
                  <div className="text-muted small">Total Rows</div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="border rounded p-3 text-center bg-success bg-opacity-10">
                  <div className="h3 mb-1 text-success">
                    <BsCheckCircle className="me-2" />
                    {importResult.success}
                  </div>
                  <div className="text-muted small">Successfully Imported</div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="border rounded p-3 text-center bg-danger bg-opacity-10">
                  <div className="h3 mb-1 text-danger">
                    <BsXCircle className="me-2" />
                    {importResult.failed}
                  </div>
                  <div className="text-muted small">Failed</div>
                </div>
              </div>
            </div>

            {/* Error Details */}
            {importResult.errors && importResult.errors.length > 0 && (
              <div>
                <Alert variant="warning">
                  <Alert.Heading className="h6">Errors Found</Alert.Heading>
                  <p className="mb-0 small">
                    The following rows could not be imported. Please fix the errors and try again.
                  </p>
                </Alert>

                <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <Table striped bordered hover size="sm">
                    <thead className="sticky-top bg-light">
                      <tr>
                        <th style={{ width: '80px' }}>Row</th>
                        <th style={{ width: '120px' }}>Field</th>
                        <th>Error Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importResult.errors.map((error, index) => (
                        <tr key={index}>
                          <td>
                            <Badge bg="danger">{error.row}</Badge>
                          </td>
                          <td>
                            {error.field ? (
                              <code className="small">{error.field}</code>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td className="small">{error.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </div>
            )}

            {/* Success Message */}
            {importResult.success > 0 && importResult.failed === 0 && (
              <Alert variant="success">
                <BsCheckCircle className="me-2" />
                All users imported successfully! The users list will be refreshed.
              </Alert>
            )}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={isUploading}>
          {importResult ? 'Close' : 'Cancel'}
        </Button>
        {!importResult && (
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
          >
            <BsUpload className="me-2" />
            {isUploading ? 'Importing...' : 'Import Users'}
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
