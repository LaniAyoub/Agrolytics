import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Form, Badge, Table } from 'react-bootstrap';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, AlertCircle, Activity } from 'lucide-react';
import { dashboardAPI } from '../services/api';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [diseaseData, setDiseaseData] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [selectedCity, setSelectedCity] = useState('all');
  const [cities, setCities] = useState([]);
  const [totalDiseaseCases, setTotalDiseaseCases] = useState(0);

  useEffect(() => {
    fetchAnalytics();
    fetchCities();
  }, [selectedCity]);

  const fetchCities = async () => {
    try {
      const response = await dashboardAPI.getCities();
      setCities(response.cities || []);
    } catch (err) {
      console.error('Error fetching cities:', err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      const cityParam = selectedCity === 'all' ? null : selectedCity;
      
      // Fetch time series data
      const timeSeriesResponse = await dashboardAPI.getTimeSeries(cityParam);
      console.log('Time series data:', timeSeriesResponse.data);
      setTimeSeriesData(timeSeriesResponse.data || []);

      // Fetch disease analytics (disease_reports collection has no city field - aggregated data)
      const diseaseResponse = await dashboardAPI.getDiseaseAnalytics(null);
      console.log('Disease data:', diseaseResponse);
      setDiseaseData(diseaseResponse.diseases || []);
      setTotalDiseaseCases(diseaseResponse.totalCases || 0);

      // Fetch summary statistics
      const summaryResponse = await dashboardAPI.getSummaryStats(cityParam);
      console.log('Summary stats for', cityParam || 'ALL', ':', summaryResponse);
      setSummaryData(summaryResponse);

    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container fluid className="main-content">
        <div className="loading">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading analytics...</p>
        </div>
      </Container>
    );
  }

  const COLORS = ['#2E7D32', '#4CAF50', '#81C784', '#FF9800', '#F44336'];

  // Prepare disease distribution data for pie chart
  const diseaseDistribution = diseaseData.slice(0, 5).map((d) => ({
    name: d.disease_name || 'Unknown',
    value: d.occurrence_count || 0,
  }));

  return (
    <Container fluid className="main-content">
      <div className="mb-4">
        <h2 className="fw-bold">Advanced Analytics</h2>
        <p className="text-muted">Comprehensive data analysis and insights</p>
      </div>

      {/* Filters */}
      <Row className="mb-4">
        <Col lg={4}>
          <Form.Group>
            <Form.Label className="fw-semibold">Filter by Location</Form.Label>
            <Form.Select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="form-select-modern"
            >
              <option value="all">All Locations</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      {/* Summary Statistics */}
      {summaryData && (
        <Row className="g-4 mb-4">
          <Col lg={3} md={6}>
            <Card className="stat-card border-start border-success border-4">
              <Card.Body>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <p className="text-muted mb-1">Avg Soil Moisture</p>
                    <h3 className="mb-0 text-success">
                      {summaryData.avgSoilMoisture?.toFixed(1) || 'N/A'}%
                    </h3>
                  </div>
                  <TrendingUp size={32} className="text-success" />
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={3} md={6}>
            <Card className="stat-card border-start border-danger border-4">
              <Card.Body>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <p className="text-muted mb-1">Avg Temperature</p>
                    <h3 className="mb-0 text-danger">
                      {summaryData.avgTemperature?.toFixed(1) || 'N/A'}°C
                    </h3>
                  </div>
                  <Activity size={32} className="text-danger" />
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={3} md={6}>
            <Card className="stat-card border-start border-primary border-4">
              <Card.Body>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <p className="text-muted mb-1">Avg Humidity</p>
                    <h3 className="mb-0 text-primary">
                      {summaryData.avgHumidity?.toFixed(1) || 'N/A'}%
                    </h3>
                  </div>
                  <Activity size={32} className="text-primary" />
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={3} md={6}>
            <Card className="stat-card border-start border-warning border-4">
              <Card.Body>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <p className="text-muted mb-1">Total Diseases</p>
                    <h3 className="mb-0 text-warning">
                      {totalDiseaseCases || 0}
                    </h3>
                  </div>
                  <AlertCircle size={32} className="text-warning" />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Charts */}
      <Row className="g-4 mb-4">
        {/* Time Series - Environmental Conditions */}
        <Col lg={8}>
          <Card>
            <Card.Header className="bg-white">
              <h5 className="mb-0 fw-semibold">Environmental Trends Over Time</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                  <XAxis
                    dataKey="date"
                    stroke="#546E7A"
                    style={{ fontSize: '0.875rem' }}
                  />
                  <YAxis stroke="#546E7A" style={{ fontSize: '0.875rem' }} />
                  <Tooltip
                    contentStyle={{
                      background: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="avgTemperature"
                    stroke="#F44336"
                    strokeWidth={2}
                    name="Temperature (°C)"
                  />
                  <Line
                    type="monotone"
                    dataKey="avgHumidity"
                    stroke="#2196F3"
                    strokeWidth={2}
                    name="Humidity (%)"
                  />
                  <Line
                    type="monotone"
                    dataKey="avgSoilMoisture"
                    stroke="#4CAF50"
                    strokeWidth={2}
                    name="Soil Moisture (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        {/* Disease Distribution Pie Chart */}
        <Col lg={4}>
          <Card>
            <Card.Header className="bg-white">
              <h5 className="mb-0 fw-semibold">Disease Distribution</h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={diseaseDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {diseaseDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Disease Reports Table */}
      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header className="bg-white">
              <h5 className="mb-0 fw-semibold">Disease Reports</h5>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table hover>
                  <thead>
                    <tr>
                      <th>Plant Type</th>
                      <th>Disease</th>
                      <th>Occurrences</th>
                      <th>Status</th>
                      <th>Severity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diseaseData.slice(0, 15).map((disease, index) => (
                      <tr key={index}>
                        <td>{disease.plant_type || 'N/A'}</td>
                        <td>{disease.disease_name}</td>
                        <td>{disease.occurrence_count || 0}</td>
                        <td>{disease.health_status || 'N/A'}</td>
                        <td>
                          <Badge
                            bg={
                              (disease.occurrence_count || 0) > 50
                                ? 'danger'
                                : (disease.occurrence_count || 0) > 20
                                ? 'warning'
                                : 'success'
                            }
                          >
                            {(disease.occurrence_count || 0) > 50
                              ? 'High'
                              : (disease.occurrence_count || 0) > 20
                              ? 'Medium'
                              : 'Low'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Analytics;
