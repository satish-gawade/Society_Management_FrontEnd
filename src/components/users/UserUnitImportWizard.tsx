import { useState, useRef } from 'react';
import { Modal, Button, Form, Alert, ProgressBar, Table, Badge, Card, Row, Col } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  BsUpload,
  BsDownload,
  BsFileEarmarkSpreadsheet,
  BsCheckCircle,
  BsXCircle,
  BsExclamationTriangle,
  BsArrowRight,
  BsArrowLeft,
  BsCloudDownload,
} from 'react-icons/bs';
import { toast } from 'react-toastify';
import { userService } from '@/services';
import type {
  ValidationResult,
  ImportUsersWithUnitsResponse,
} from '@/services/userService';
import { useAuth } from '@/hooks/useAuth';

interface UserUnitImportWizardProps {
  show: boolean;
  onHide: () => void;
}

type WizardStep = 'upload' | 'validate' | 'import' | 'results';

export default function UserUnitImportWizard({ show, onHide }: UserUnitImportWizardProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Wizard state
  const [currentStep, setCurrentStep] = useState<WizardStep>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [importResult, setImportResult] = useState<ImportUsersWithUnitsResponse | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [skipInvalidRows, setSkipInvalidRows] = useState(true);
  const [updateExisting, setUpdateExisting] = useState(false);

  // Validation mutation
  const validateMutation = useMutation({
    mutationFn: (file: File) =>
      userService.validateImportFile(file, user?.societyId ? parseInt(user.societyId) : undefined),
    onMutate: () => {
      setIsProcessing(true);
    },
    onSuccess: (data) => {
      setIsProcessing(false);
      setValidationResult(data);
      
      if (data.invalidRows === 0) {
        toast.success(`Validation passed! ${data.validRows} row(s) ready to import.`);
      } else {
        toast.warning(`Found ${data.invalidRows} error(s). Review before proceeding.`);
      }
      
      setCurrentStep('validate');
    },
    onError: (error: any) => {
      setIsProcessing(false);
      const errorMessage = error?.response?.data?.message || 'Validation failed';
      toast.error(errorMessage);
    },
  });

  // Import mutation
  const importMutation = useMutation({
    mutationFn: () => {
      if (!selectedFile) throw new Error('No file selected');
      return userService.importUsersWithUnits({
        file: selectedFile,
        societyId: user?.societyId ? parseInt(user.societyId) : undefined,
        skipInvalidRows,
        updateExisting,
      });
    },
    onMutate: () => {
      setIsProcessing(true);
      setCurrentStep('import');
    },
    onSuccess: (data) => {
      setIsProcessing(false);
      setImportResult(data);
      setCurrentStep('results');
      
      if (data.success > 0) {
        toast.success(`Successfully imported ${data.success} user(s)!`);
        queryClient.invalidateQueries({ queryKey: ['users'] });
      }
      
      if (data.failed > 0) {
        toast.warning(`${data.failed} user(s) failed to import.`);
      }
    },
    onError: (error: any) => {
      setIsProcessing(false);
      setCurrentStep('validate');
      const errorMessage = error?.response?.data?.message || 'Import failed';
      toast.error(errorMessage);
    },
  });

  // Retry failed rows mutation
  const retryMutation = useMutation({
    mutationFn: () => {
      if (!importResult?.errors) throw new Error('No errors to retry');
      
      const failedRows = importResult.errors.map((error) => ({
        row: error.row,
        data: error.data || {},
      }));

      return userService.retryFailedRows({
        failedRows,
        societyId: user?.societyId ? parseInt(user.societyId) : undefined,
      });
    },
    onMutate: () => {
      setIsProcessing(true);
    },
    onSuccess: (data) => {
      setIsProcessing(false);
      
      // Merge retry results with original import result
      const newImportResult: ImportUsersWithUnitsResponse = {
        success: (importResult?.success || 0) + data.success,
        failed: data.failed,
        skipped: (importResult?.skipped || 0) + data.skipped,
        total: importResult?.total || 0,
        errors: data.errors,
        importedUsers: [
          ...(importResult?.importedUsers || []),
          ...(data.importedUsers || []),
        ],
      };
      
      setImportResult(newImportResult);
      
      if (data.success > 0) {
        toast.success(`Retry successful! Imported ${data.success} more user(s).`);
        queryClient.invalidateQueries({ queryKey: ['users'] });
      }
      
      if (data.failed > 0) {
        toast.error(`${data.failed} user(s) still failed.`);
      }
    },
    onError: (error: any) => {
      setIsProcessing(false);
      const errorMessage = error?.response?.data?.message || 'Retry failed';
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

      // Validate file size (max 10MB for bulk imports)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }

      setSelectedFile(file);
      setValidationResult(null);
      setImportResult(null);
    }
  };

  // Handle template download
  const handleDownloadTemplate = async () => {
    try {
      const blob = await userService.downloadUnitImportTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'user-unit-import-template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Template downloaded successfully');
    } catch (error) {
      toast.error('Failed to download template');
    }
  };

  // Handle error report download
  const handleDownloadErrorReport = async () => {
    if (!importResult?.errors || importResult.errors.length === 0) {
      toast.info('No errors to download');
      return;
    }

    try {
      const blob = await userService.downloadErrorReport(importResult.errors);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `import-errors-${new Date().getTime()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Error report downloaded');
    } catch (error) {
      toast.error('Failed to download error report');
    }
  };

  // Wizard navigation
  const handleNext = () => {
    if (currentStep === 'upload' && selectedFile) {
      validateMutation.mutate(selectedFile);
    } else if (currentStep === 'validate') {
      importMutation.mutate();
    }
  };

  const handleBack = () => {
    if (currentStep === 'validate') {
      setCurrentStep('upload');
    } else if (currentStep === 'results') {
      setCurrentStep('validate');
    }
  };

  const handleRetry = () => {
    retryMutation.mutate();
  };

  // Reset wizard
  const handleClose = () => {
    setCurrentStep('upload');
    setSelectedFile(null);
    setValidationResult(null);
    setImportResult(null);
    setIsProcessing(false);
    setSkipInvalidRows(true);
    setUpdateExisting(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onHide();
  };

  // Get step progress percentage
  const getStepProgress = (): number => {
    switch (currentStep) {
      case 'upload':
        return 25;
      case 'validate':
        return 50;
      case 'import':
        return 75;
      case 'results':
        return 100;
      default:
        return 0;
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="xl" centered backdrop="static">
      <Modal.Header closeButton={!isProcessing}>
        <Modal.Title>
          <BsUpload className="me-2" />
          Import Users with Unit Mapping - Wizard
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {/* Progress Bar */}
        <div className="mb-4">
          <ProgressBar now={getStepProgress()} label={`Step ${getStepProgress() / 25} of 4`} />
          <div className="d-flex justify-content-between mt-2 small text-muted">
            <span className={currentStep === 'upload' ? 'fw-bold text-primary' : ''}>
              1. Upload
            </span>
            <span className={currentStep === 'validate' ? 'fw-bold text-primary' : ''}>
              2. Validate
            </span>
            <span className={currentStep === 'import' ? 'fw-bold text-primary' : ''}>
              3. Import
            </span>
            <span className={currentStep === 'results' ? 'fw-bold text-primary' : ''}>
              4. Results
            </span>
          </div>
        </div>

        {/* Step 1: Upload */}
        {currentStep === 'upload' && (
          <div>
            <Alert variant="info">
              <Alert.Heading className="h6">Import Users with Unit Mappings</Alert.Heading>
              <ol className="mb-0 ps-3">
                <li>Download the CSV template with unit mapping columns</li>
                <li>Fill in: username, email, mobile, fullName, role, buildingNumber, unitNumber</li>
                <li>Upload the completed file</li>
                <li>Review validation results</li>
                <li>Complete the import</li>
              </ol>
            </Alert>

            {/* Download Template */}
            <div className="mb-4 text-center">
              <Button variant="outline-primary" onClick={handleDownloadTemplate}>
                <BsDownload className="me-2" />
                Download CSV Template (with Unit Columns)
              </Button>
            </div>

            <hr />

            {/* File Upload */}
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
                disabled={isProcessing}
              />
              <Form.Text className="text-muted">
                Accepted formats: CSV, XLSX, XLS (Max size: 10MB)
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
          </div>
        )}

        {/* Step 2: Validate */}
        {currentStep === 'validate' && validationResult && (
          <div>
            <h6 className="mb-3">Validation Results</h6>

            {/* Summary Cards */}
            <Row className="g-3 mb-4">
              <Col md={3}>
                <Card className="border-0 shadow-sm">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1">{validationResult.totalRows}</div>
                    <div className="text-muted small">Total Rows</div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="border-0 shadow-sm bg-success bg-opacity-10">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1 text-success">
                      <BsCheckCircle className="me-1" />
                      {validationResult.validRows}
                    </div>
                    <div className="text-muted small">Valid Rows</div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="border-0 shadow-sm bg-danger bg-opacity-10">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1 text-danger">
                      <BsXCircle className="me-1" />
                      {validationResult.invalidRows}
                    </div>
                    <div className="text-muted small">Invalid Rows</div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="border-0 shadow-sm bg-warning bg-opacity-10">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1 text-warning">
                      <BsExclamationTriangle className="me-1" />
                      {validationResult.warnings?.length || 0}
                    </div>
                    <div className="text-muted small">Warnings</div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Options */}
            <Card className="mb-3">
              <Card.Body>
                <Form.Group className="mb-2">
                  <Form.Check
                    type="checkbox"
                    id="skipInvalidRows"
                    label="Skip invalid rows and import valid ones"
                    checked={skipInvalidRows}
                    onChange={(e) => setSkipInvalidRows(e.target.checked)}
                  />
                </Form.Group>
                <Form.Group>
                  <Form.Check
                    type="checkbox"
                    id="updateExisting"
                    label="Update existing users if duplicate username/mobile found"
                    checked={updateExisting}
                    onChange={(e) => setUpdateExisting(e.target.checked)}
                  />
                </Form.Group>
              </Card.Body>
            </Card>

            {/* Error Details */}
            {validationResult.errors && validationResult.errors.length > 0 && (
              <div>
                <Alert variant="danger">
                  <Alert.Heading className="h6">Validation Errors</Alert.Heading>
                  <p className="mb-0 small">
                    {skipInvalidRows
                      ? `${validationResult.invalidRows} row(s) will be skipped during import.`
                      : 'Fix these errors before proceeding with import.'}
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
                      {validationResult.errors.map((error, index) => (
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

            {/* Proceed or Fix */}
            {validationResult.invalidRows > 0 && !skipInvalidRows && (
              <Alert variant="warning" className="mt-3">
                <BsExclamationTriangle className="me-2" />
                You must fix all errors before importing, or enable "Skip invalid rows" option.
              </Alert>
            )}
          </div>
        )}

        {/* Step 3: Import (Processing) */}
        {currentStep === 'import' && (
          <div className="text-center py-5">
            <div className="mb-4">
              <div className="spinner-border text-primary" style={{ width: '4rem', height: '4rem' }} role="status">
                <span className="visually-hidden">Importing...</span>
              </div>
            </div>
            <h5>Importing Users...</h5>
            <p className="text-muted">Please wait while we process your file.</p>
            <ProgressBar animated now={100} className="mt-3" />
          </div>
        )}

        {/* Step 4: Results */}
        {currentStep === 'results' && importResult && (
          <div>
            <h6 className="mb-3">Import Results</h6>

            {/* Summary Cards */}
            <Row className="g-3 mb-4">
              <Col md={3}>
                <Card className="border-0 shadow-sm">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1">{importResult.total}</div>
                    <div className="text-muted small">Total Processed</div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="border-0 shadow-sm bg-success bg-opacity-10">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1 text-success">
                      <BsCheckCircle className="me-1" />
                      {importResult.success}
                    </div>
                    <div className="text-muted small">Imported</div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="border-0 shadow-sm bg-danger bg-opacity-10">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1 text-danger">
                      <BsXCircle className="me-1" />
                      {importResult.failed}
                    </div>
                    <div className="text-muted small">Failed</div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="border-0 shadow-sm bg-secondary bg-opacity-10">
                  <Card.Body className="text-center">
                    <div className="h4 mb-1 text-secondary">{importResult.skipped}</div>
                    <div className="text-muted small">Skipped</div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Actions for Failed Rows */}
            {importResult.failed > 0 && importResult.errors && (
              <div className="mb-4">
                <Alert variant="warning">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{importResult.failed} row(s) failed to import.</strong>
                      <div className="small">You can retry failed rows or download the error report.</div>
                    </div>
                    <div className="d-flex gap-2">
                      <Button
                        variant="outline-warning"
                        size="sm"
                        onClick={handleRetry}
                        disabled={isProcessing}
                      >
                        Retry Failed Rows
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={handleDownloadErrorReport}
                      >
                        <BsCloudDownload className="me-1" />
                        Download Error Report
                      </Button>
                    </div>
                  </div>
                </Alert>

                {/* Error Details Table */}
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
                All users imported successfully!
              </Alert>
            )}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <div className="d-flex justify-content-between w-100">
          <div>
            {currentStep !== 'upload' && currentStep !== 'import' && (
              <Button variant="outline-secondary" onClick={handleBack} disabled={isProcessing}>
                <BsArrowLeft className="me-2" />
                Back
              </Button>
            )}
          </div>
          <div className="d-flex gap-2">
            <Button variant="secondary" onClick={handleClose} disabled={isProcessing}>
              {currentStep === 'results' ? 'Close' : 'Cancel'}
            </Button>
            {currentStep === 'upload' && (
              <Button
                variant="primary"
                onClick={handleNext}
                disabled={!selectedFile || isProcessing}
              >
                Validate File
                <BsArrowRight className="ms-2" />
              </Button>
            )}
            {currentStep === 'validate' && (
              <Button
                variant="primary"
                onClick={handleNext}
                disabled={
                  isProcessing ||
                  (!validationResult ||
                    (validationResult.invalidRows > 0 && !skipInvalidRows))
                }
              >
                Import Users
                <BsArrowRight className="ms-2" />
              </Button>
            )}
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
}
