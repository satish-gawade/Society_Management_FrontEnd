import { useState } from 'react';
import { Modal, Button, Form, Alert, Card } from 'react-bootstrap';
import { BsDownload, BsFileEarmarkSpreadsheet } from 'react-icons/bs';
import { toast } from 'react-toastify';
import { userService } from '@/services';
import type { ExportUsersParams } from '@/services/userService';
import { useAuth } from '@/hooks/useAuth';

interface UserUnitExportModalProps {
  show: boolean;
  onHide: () => void;
}

export default function UserUnitExportModal({ show, onHide }: UserUnitExportModalProps) {
  const { user } = useAuth();
  const [exportParams, setExportParams] = useState<ExportUsersParams>({
    societyId: user?.societyId ? parseInt(user.societyId) : undefined,
    includeInactive: false,
    format: 'csv',
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await userService.exportUsersWithUnits(exportParams);
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `users-export-${new Date().getTime()}.${exportParams.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Users exported successfully');
      onHide();
    } catch (error) {
      toast.error('Failed to export users');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <BsDownload className="me-2" />
          Export Users with Unit Mappings
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Alert variant="info" className="mb-4">
          <p className="mb-0 small">
            Export all users with their associated units to CSV or Excel format.
            The export will include unit numbers, building details, and user information.
          </p>
        </Alert>

        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Export Format</Form.Label>
            <div>
              <Form.Check
                inline
                type="radio"
                label="CSV"
                name="format"
                id="format-csv"
                checked={exportParams.format === 'csv'}
                onChange={() => setExportParams({ ...exportParams, format: 'csv' })}
              />
              <Form.Check
                inline
                type="radio"
                label="Excel (XLSX)"
                name="format"
                id="format-xlsx"
                checked={exportParams.format === 'xlsx'}
                onChange={() => setExportParams({ ...exportParams, format: 'xlsx' })}
              />
            </div>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Include inactive users"
              checked={exportParams.includeInactive}
              onChange={(e) =>
                setExportParams({ ...exportParams, includeInactive: e.target.checked })
              }
            />
          </Form.Group>

          <Card className="bg-light border-0">
            <Card.Body>
              <h6 className="mb-2">Export will include:</h6>
              <ul className="mb-0 small">
                <li>User details (name, username, mobile, email, role)</li>
                <li>Unit number and building information</li>
                <li>Relationship type (Owner/Tenant/Family)</li>
                <li>Move-in dates</li>
                <li>User status (Active/Inactive)</li>
              </ul>
            </Card.Body>
          </Card>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={isExporting}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleExport} disabled={isExporting}>
          <BsFileEarmarkSpreadsheet className="me-2" />
          {isExporting ? 'Exporting...' : 'Export Users'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
