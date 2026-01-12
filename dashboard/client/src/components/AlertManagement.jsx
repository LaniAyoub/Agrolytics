import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Form, Badge, Button } from 'react-bootstrap';
import { AlertCircle, AlertTriangle, Info, Filter, RefreshCw } from 'lucide-react';
import { dashboardAPI } from '../services/api';

const AlertManagement = () => {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState([]);
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [cities, setCities] = useState([]);

  useEffect(() => {
    fetchAlerts();
    fetchCities();
  }, []);

  useEffect(() => {
    filterAlerts();
  }, [selectedCity, selectedType, alerts]);

  const fetchCities = async () => {
    try {
      const response = await dashboardAPI.getCities();
      setCities(response.cities || []);
    } catch (err) {
      console.error('Error fetching cities:', err);
    }
  };

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getAlerts();
      console.log('🚨 Alerts response:', response);
      console.log('🚨 Sample alert severities:', 
        response.alerts?.slice(0, 5).map(a => a.severity)
      );
      setAlerts(response.alerts || []);
    } catch (err) {
      console.error('Error fetching alerts:', err);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const filterAlerts = () => {
    let filtered = [...alerts];

    if (selectedCity !== 'all') {
      filtered = filtered.filter((alert) => alert.city === selectedCity);
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter((alert) => alert.alert_type === selectedType);
    }

    setFilteredAlerts(filtered);
  };

  const getSeverityIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
      case 'high':
        return <AlertCircle size={20} />;
      case 'medium':
      case 'warning':
        return <AlertTriangle size={20} />;
      default:
        return <Info size={20} />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
      case 'high':
        return 'danger';
      case 'medium':
      case 'warning':
        return 'warning';
      default:
        return 'info';
    }
  };

  const getAlertTypes = () => {
    const types = [...new Set(alerts.map((a) => a.alert_type).filter(Boolean))];
    return types;
  };

  if (loading) {
    return (
      <Container fluid className="main-content">
        <div className="loading">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading alerts...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="main-content">
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <div>
          <h2 className="fw-bold">Alert Management</h2>
          <p className="text-muted">Monitor and manage system alerts</p>
        </div>
        <Button variant="success" onClick={fetchAlerts}>
          <RefreshCw size={18} className="me-2" />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <Row className="g-4 mb-4">
        <Col lg={3} md={6}>
          <Card className="stat-card border-start border-danger border-4">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-1">Critical Alerts</p>
                  <h3 className="mb-0 text-danger">
                    {
                      alerts.filter(
                        (a) =>
                          a.severity?.toLowerCase() === 'critical' ||
                          a.severity?.toLowerCase() === 'high'
                      ).length
                    }
                  </h3>
                </div>
                <AlertCircle size={32} className="text-danger" />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={3} md={6}>
          <Card className="stat-card border-start border-warning border-4">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-1">Warning Alerts</p>
                  <h3 className="mb-0 text-warning">
                    {
                      alerts.filter(
                        (a) =>
                          a.severity?.toLowerCase() === 'medium' ||
                          a.severity?.toLowerCase() === 'warning'
                      ).length
                    }
                  </h3>
                </div>
                <AlertTriangle size={32} className="text-warning" />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={3} md={6}>
          <Card className="stat-card border-start border-info border-4">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-1">Info Alerts</p>
                  <h3 className="mb-0 text-info">
                    {
                      alerts.filter(
                        (a) =>
                          a.severity?.toLowerCase() === 'low' ||
                          a.severity?.toLowerCase() === 'info'
                      ).length
                    }
                  </h3>
                </div>
                <Info size={32} className="text-info" />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={3} md={6}>
          <Card className="stat-card border-start border-success border-4">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-1">Total Alerts</p>
                  <h3 className="mb-0 text-success">{alerts.length}</h3>
                </div>
                <Filter size={32} className="text-success" />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Row className="mb-4">
        <Col lg={4} md={6}>
          <Form.Group>
            <Form.Label className="fw-semibold">Filter by Location</Form.Label>
            <Form.Select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="form-select-modern"
            >
              <option value="all">All Locations ({alerts.length} alerts)</option>
              {cities.map((city) => {
                const cityAlertCount = alerts.filter(a => a.city === city).length;
                return (
                  <option key={city} value={city}>
                    {city} {cityAlertCount > 0 ? `(${cityAlertCount} alerts)` : '(No alerts)'}
                  </option>
                );
              })}
            </Form.Select>
          </Form.Group>
        </Col>

        <Col lg={4} md={6}>
          <Form.Group>
            <Form.Label className="fw-semibold">Filter by Type</Form.Label>
            <Form.Select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="form-select-modern"
            >
              <option value="all">All Types</option>
              {getAlertTypes().map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      {/* City Alert Distribution Info */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h6 className="fw-semibold mb-3">
                <Filter size={18} className="me-2" />
                Alert Distribution by City
              </h6>
              <div className="d-flex flex-wrap gap-3">
                {cities.map((city) => {
                  const cityAlertCount = alerts.filter(a => a.city === city).length;
                  const hasAlerts = cityAlertCount > 0;
                  return (
                    <Badge
                      key={city}
                      bg={hasAlerts ? 'danger' : 'secondary'}
                      className="py-2 px-3"
                      style={{ fontSize: '0.9rem' }}
                    >
                      {city}: {cityAlertCount} alert{cityAlertCount !== 1 ? 's' : ''}
                    </Badge>
                  );
                })}
              </div>
              {cities.filter(city => alerts.filter(a => a.city === city).length === 0).length > 0 && (
                <p className="text-muted mb-0 mt-3" style={{ fontSize: '0.9rem' }}>
                  <Info size={16} className="me-1" />
                  Cities with no alerts have no diseased plants with risk probability ≥ 60%
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Alerts List */}
      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header className="bg-white">
              <h5 className="mb-0 fw-semibold">
                Active Alerts ({filteredAlerts.length})
              </h5>
            </Card.Header>
            <Card.Body>
              {filteredAlerts.length === 0 ? (
                <div className="text-center py-5">
                  <Info size={48} className="text-muted mb-3" />
                  <p className="text-muted">No alerts found matching your filters</p>
                </div>
              ) : (
                <div className="alerts-list">
                  {filteredAlerts.map((alert, index) => (
                    <div
                      key={index}
                      className={`alert-item alert-${getSeverityColor(
                        alert.severity
                      )} mb-3`}
                    >
                      <div className="d-flex align-items-start">
                        <div className="alert-icon me-3">
                          {getSeverityIcon(alert.severity)}
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h6 className="mb-1 fw-semibold">
                                {alert.alert_type || 'Alert'}
                              </h6>
                              <div className="d-flex align-items-center gap-2">
                                <Badge bg={getSeverityColor(alert.severity)}>
                                  {alert.severity || 'Unknown'}
                                </Badge>
                                <Badge bg="secondary">{alert.city}</Badge>
                                <span className="text-muted small">
                                  {alert.created_at || alert.data_date || 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <p className="mb-2">{alert.message || alert.description}</p>
                          {alert.recommendation && (
                            <div className="alert alert-light mb-0 py-2">
                              <strong>Recommendation:</strong> {alert.recommendation}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AlertManagement;
