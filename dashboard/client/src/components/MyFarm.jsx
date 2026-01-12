import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Badge, Alert, Button, Nav } from 'react-bootstrap';
import { 
  Droplets, Thermometer, Wind, AlertTriangle, TrendingUp,
  MapPin, User, Calendar, Activity, CheckCircle, AlertCircle,
  Cloud, Sunrise, Eye, Target
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import KPICard from './KPICard';

const MyFarm = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [farmData, setFarmData] = useState(null);
  const [cityData, setCityData] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('farm'); // 'farm' or 'city'
  const [trendPeriod, setTrendPeriod] = useState('30'); // '7', '30', '90', 'all' days

  useEffect(() => {
    console.log('🚜 MyFarm MOUNTED - This SHOULD appear for farmers!');
    // Only farmers can access My Farm
    if (user && user.role !== 'farmer') {
      setError('My Farm is only available for farmer accounts');
      setLoading(false);
      return;
    }
    fetchMyFarmData();
    fetchCityWeatherData();
  }, [user, trendPeriod]); // Re-fetch when trend period changes

  const fetchMyFarmData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dashboardAPI.getMyFarm(trendPeriod);
      console.log('🌾 My Farm data received:', data);
      
      if (!data || !data.hasData) {
        setFarmData(null);
      } else {
        setFarmData(data);
      }
    } catch (err) {
      console.error('Error fetching farm data:', err);
      setError(err.response?.data?.error || 'Failed to load farm data. Please try again later.');
      setFarmData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchCityWeatherData = async () => {
    try {
      const data = await dashboardAPI.getSummary();
      console.log('🌤️ City weather data received:', data);
      setCityData(data);
    } catch (err) {
      console.error('Error fetching city weather:', err);
      // Don't show error for city data, it's optional
    }
  };

  if (loading) {
    return (
      <Container fluid className="main-content d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <Spinner animation="border" variant="success" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid className="main-content">
        <Alert variant="warning" className="d-flex align-items-center">
          <AlertCircle size={20} className="me-2 flex-shrink-0" />
          <div>
            <strong>Unable to load farm data</strong>
            <div className="mt-1">{error}</div>
            {user && user.role === 'farmer' && (
              <Button 
                variant="outline-warning" 
                size="sm" 
                className="mt-2"
                onClick={fetchMyFarmData}
              >
                Try Again
              </Button>
            )}
          </div>
        </Alert>
      </Container>
    );
  }

  // Determine soil moisture status
  const getMoistureStatus = (value) => {
    if (value < 30) return { status: 'Low', variant: 'danger', icon: AlertTriangle };
    if (value < 50) return { status: 'Moderate', variant: 'warning', icon: Activity };
    return { status: 'Good', variant: 'success', icon: CheckCircle };
  };

  return (
    <Container fluid className="main-content">
      {/* Welcome Header */}
      <div className="mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="fw-bold mb-2">
              🌾 My Farm Dashboard
            </h2>
            <p className="text-muted mb-0">
              <MapPin size={16} className="me-1" />
              {user?.city || 'Your Location'}
              <span className="mx-2">•</span>
              <User size={16} className="me-1" />
              {user?.name || 'Farmer'}
              <span className="mx-2">•</span>
              <Calendar size={16} className="me-1" />
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </Col>
        </Row>
      </div>

      {/* Tab Navigation */}
      <Nav variant="tabs" className="mb-4">
        <Nav.Item>
          <Nav.Link 
            active={activeTab === 'farm'} 
            onClick={() => setActiveTab('farm')}
            className="d-flex align-items-center"
          >
            <Target size={16} className="me-2" />
            <strong>My Farm Sensors</strong>
            <Badge bg="success" className="ms-2" style={{ fontSize: '10px' }}>PERSONAL</Badge>
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link 
            active={activeTab === 'city'} 
            onClick={() => setActiveTab('city')}
            className="d-flex align-items-center"
          >
            <Cloud size={16} className="me-2" />
            <strong>City Weather Forecast</strong>
            <Badge bg="info" className="ms-2" style={{ fontSize: '10px' }}>REGIONAL</Badge>
          </Nav.Link>
        </Nav.Item>
      </Nav>

      {/* My Farm Sensors Tab */}
      {activeTab === 'farm' && (
        <>
          {!farmData ? (
            <Alert variant="info" className="d-flex align-items-center">
              <AlertCircle size={20} className="me-2" />
              <div>
                <strong>No personal sensor data available yet</strong>
                <div className="mt-1">
                  Your farm sensors haven't collected data yet. Check the City Weather tab for regional conditions.
                </div>
                <Button 
                  variant="outline-info" 
                  size="sm" 
                  className="mt-2"
                  onClick={() => setActiveTab('city')}
                >
                  View City Weather
                </Button>
              </div>
            </Alert>
          ) : (
            <>
              {/* Current Conditions */}
              <Row className="g-4 mb-4">
                <Col lg={3} md={6}>
                  <KPICard
                    title="Soil Moisture"
                    value={farmData.currentConditions.soilMoisture.toFixed(1)}
                    unit="%"
                    icon={<Droplets size={24} />}
                    status={
                      farmData.currentConditions.soilMoisture < 30 ? 'danger' : 
                      farmData.currentConditions.soilMoisture < 50 ? 'warning' : 'success'
                    }
                  />
                </Col>

                <Col lg={3} md={6}>
                  <KPICard
                    title="Temperature"
                    value={farmData.currentConditions.temperature.toFixed(1)}
                    unit="°C"
                    icon={<Thermometer size={24} />}
                    status="normal"
                  />
                </Col>

                <Col lg={3} md={6}>
                  <KPICard
                    title="Humidity"
                    value={farmData.currentConditions.humidity.toFixed(1)}
                    unit="%"
                    icon={<Wind size={24} />}
                    status="normal"
                  />
                </Col>

                <Col lg={3} md={6}>
                  <KPICard
                    title="Active Alerts"
                    value={farmData.alerts.total}
                    icon={<AlertTriangle size={24} />}
                    status={farmData.alerts.total > 0 ? 'danger' : 'success'}
                  />
                </Col>
              </Row>

              {/* Recommendations */}
              {farmData.recommendations && farmData.recommendations.length > 0 && (
                <Row className="mb-4">
                  <Col>
                    <Card className="border-0 shadow-sm">
                      <Card.Body>
                        <h5 className="fw-semibold mb-3">
                          <TrendingUp size={20} className="me-2" />
                          Recommended Actions for Your Farm
                        </h5>
                        {farmData.recommendations.map((rec, index) => (
                          <Alert 
                            key={index} 
                            variant={rec.severity === 'high' ? 'danger' : rec.severity === 'medium' ? 'warning' : 'info'}
                            className="mb-2"
                          >
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <strong>{rec.message}</strong>
                                <div className="mt-1 small">
                                  <CheckCircle size={14} className="me-1" />
                                  Action: {rec.action}
                                </div>
                              </div>
                              <Badge bg={rec.severity === 'high' ? 'danger' : rec.severity === 'medium' ? 'warning' : 'info'}>
                                {rec.type.replace('_', ' ').toUpperCase()}
                              </Badge>
                            </div>
                          </Alert>
                        ))}
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Long-term Sensor Trends */}
              {farmData.trends && farmData.trends.length > 0 && (
                <Row className="mb-4">
                  <Col>
                    <Card className="border-0 shadow-sm">
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h5 className="fw-semibold mb-0">
                            <Activity size={20} className="me-2" />
                            Long-Term Sensor Trends (Your Farm)
                          </h5>
                          <div className="btn-group" role="group">
                            <button
                              type="button"
                              className={`btn btn-sm ${trendPeriod === '7' ? 'btn-success' : 'btn-outline-success'}`}
                              onClick={() => setTrendPeriod('7')}
                            >
                              7 Days
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${trendPeriod === '30' ? 'btn-success' : 'btn-outline-success'}`}
                              onClick={() => setTrendPeriod('30')}
                            >
                              30 Days
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${trendPeriod === '90' ? 'btn-success' : 'btn-outline-success'}`}
                              onClick={() => setTrendPeriod('90')}
                            >
                              90 Days
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${trendPeriod === 'all' ? 'btn-success' : 'btn-outline-success'}`}
                              onClick={() => setTrendPeriod('all')}
                            >
                              All Time
                            </button>
                          </div>
                        </div>
                        <ResponsiveContainer width="100%" height={350}>
                          <LineChart data={farmData.trends.map(item => {
                            const date = new Date(item.date);
                            // Format date based on trend period
                            let dateLabel;
                            if (trendPeriod === '7') {
                              // Short format for 7 days: "Jan 11"
                              dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                            } else if (trendPeriod === '30') {
                              // Medium format for 30 days: "Jan 11"
                              dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                            } else {
                              // Long format for 90+ days: "Jan 2026"
                              dateLabel = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                            }
                            return {
                              ...item,
                              date: dateLabel
                            };
                          })}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                              dataKey="date" 
                              angle={trendPeriod === '90' || trendPeriod === 'all' ? -45 : 0}
                              textAnchor={trendPeriod === '90' || trendPeriod === 'all' ? 'end' : 'middle'}
                              height={trendPeriod === '90' || trendPeriod === 'all' ? 80 : 60}
                              interval={trendPeriod === 'all' ? 'preserveStartEnd' : 'auto'}
                            />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line 
                              type="monotone" 
                              dataKey="moisture" 
                              stroke="#4ecdc4" 
                              name="Soil Moisture (%)" 
                              strokeWidth={2}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="temperature" 
                              stroke="#ff6b6b" 
                              name="Temperature (°C)" 
                              strokeWidth={2}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="humidity" 
                              stroke="#95e1d3" 
                              name="Humidity (%)" 
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Soil Details */}
              <Row className="mb-4">
                <Col lg={6}>
                  <Card className="border-0 shadow-sm">
                    <Card.Body>
                      <h6 className="fw-semibold mb-3">
                        <Droplets size={18} className="me-2" />
                        Soil Conditions (Your Farm)
                      </h6>
                      <div className="mb-2">
                        <div className="d-flex justify-content-between">
                          <span>Soil Moisture:</span>
                          <strong>{farmData.currentConditions.soilMoisture.toFixed(1)}%</strong>
                        </div>
                        <div className="progress mt-1" style={{ height: '8px' }}>
                          <div 
                            className={`progress-bar ${
                              farmData.currentConditions.soilMoisture < 30 ? 'bg-danger' :
                              farmData.currentConditions.soilMoisture < 50 ? 'bg-warning' : 'bg-success'
                            }`}
                            style={{ width: `${farmData.currentConditions.soilMoisture}%` }}
                          ></div>
                        </div>
                      </div>
                      {farmData.currentConditions.soilPH && (
                        <div className="mb-2">
                          <div className="d-flex justify-content-between">
                            <span>Soil pH:</span>
                            <strong>{farmData.currentConditions.soilPH.toFixed(1)}</strong>
                          </div>
                          <small className="text-muted">Optimal range: 6.0 - 7.0</small>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={6}>
                  <Card className="border-0 shadow-sm">
                    <Card.Body>
                      <h6 className="fw-semibold mb-3">
                        <AlertTriangle size={18} className="me-2" />
                        Alert Summary (Your Farm)
                      </h6>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Total Active Alerts:</span>
                        <Badge bg={farmData.alerts.total > 0 ? 'danger' : 'success'}>
                          {farmData.alerts.total}
                        </Badge>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Disease Alerts:</span>
                        <Badge bg={farmData.alerts.diseaseAlerts > 0 ? 'warning' : 'success'}>
                          {farmData.alerts.diseaseAlerts}
                        </Badge>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Status:</span>
                        <Badge bg={farmData.alerts.total === 0 ? 'success' : farmData.alerts.total < 3 ? 'warning' : 'danger'}>
                          {farmData.alerts.total === 0 ? 'All Clear' : farmData.alerts.total < 3 ? 'Monitoring' : 'Attention Required'}
                        </Badge>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </>
          )}
        </>
      )}

      {/* City Weather Forecast Tab */}
      {activeTab === 'city' && (
        <>
          {!cityData ? (
            <Alert variant="warning">
              <AlertCircle size={20} className="me-2" />
              Unable to load city weather data. Please try again later.
            </Alert>
          ) : (
            <>
              <Alert variant="info" className="mb-4">
                <Sunrise size={20} className="me-2" />
                <strong>Regional Weather Conditions for {user?.city || 'Your City'}</strong>
                <div className="mt-1 small">
                  This data represents averaged conditions across all farms in your city/region.
                </div>
              </Alert>

              {/* City Weather KPIs */}
              <Row className="g-4 mb-4">
                <Col lg={3} md={6}>
                  <KPICard
                    title="Avg Soil Moisture"
                    value={cityData.avgSoilMoisture ? parseFloat(cityData.avgSoilMoisture).toFixed(1) : '0'}
                    unit="%"
                    icon={<Droplets size={24} />}
                    status={
                      cityData.avgSoilMoisture < 30 ? 'danger' : 
                      cityData.avgSoilMoisture > 0 ? 'success' : 'normal'
                    }
                  />
                </Col>

                <Col lg={3} md={6}>
                  <KPICard
                    title="Avg Temperature"
                    value={cityData.avgTemperature ? parseFloat(cityData.avgTemperature).toFixed(1) : '0'}
                    unit="°C"
                    icon={<Thermometer size={24} />}
                    status="normal"
                  />
                </Col>

                <Col lg={3} md={6}>
                  <KPICard
                    title="Avg Humidity"
                    value={cityData.avgHumidity ? parseFloat(cityData.avgHumidity).toFixed(1) : '0'}
                    unit="%"
                    icon={<Wind size={24} />}
                    status="success"
                  />
                </Col>

                <Col lg={3} md={6}>
                  <KPICard
                    title="Disease Cases"
                    value={cityData.totalDiseaseCases || 0}
                    icon={<AlertTriangle size={24} />}
                    status={
                      cityData.diseaseRisk === 'HIGH' ? 'danger' : 
                      cityData.diseaseRisk === 'MEDIUM' ? 'warning' : 'success'
                    }
                  />
                </Col>
              </Row>

              {/* City Weather Details */}
              <Row className="mb-4">
                <Col lg={6}>
                  <Card className="border-0 shadow-sm">
                    <Card.Body>
                      <h6 className="fw-semibold mb-3">
                        <Cloud size={18} className="me-2" />
                        Regional Climate Summary
                      </h6>
                      <div className="mb-3">
                        <div className="d-flex justify-content-between mb-2">
                          <span className="text-muted">Average Soil Moisture:</span>
                          <strong>{cityData.avgSoilMoisture ? parseFloat(cityData.avgSoilMoisture).toFixed(1) : 'N/A'}%</strong>
                        </div>
                        <div className="progress" style={{ height: '6px' }}>
                          <div 
                            className="progress-bar bg-info"
                            style={{ width: `${cityData.avgSoilMoisture || 0}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="mb-2">
                        <div className="d-flex justify-content-between">
                          <span className="text-muted">Temperature Range:</span>
                          <strong>{cityData.avgTemperature ? parseFloat(cityData.avgTemperature).toFixed(1) : 'N/A'}°C</strong>
                        </div>
                      </div>
                      <div>
                        <div className="d-flex justify-content-between">
                          <span className="text-muted">Humidity Level:</span>
                          <strong>{cityData.avgHumidity ? parseFloat(cityData.avgHumidity).toFixed(1) : 'N/A'}%</strong>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={6}>
                  <Card className="border-0 shadow-sm">
                    <Card.Body>
                      <h6 className="fw-semibold mb-3">
                        <Eye size={18} className="me-2" />
                        Regional Risk Assessment
                      </h6>
                      <div className="mb-2">
                        <div className="d-flex justify-content-between">
                          <span>Disease Risk Level:</span>
                          <Badge bg={
                            cityData.diseaseRisk === 'HIGH' ? 'danger' : 
                            cityData.diseaseRisk === 'MEDIUM' ? 'warning' : 
                            cityData.diseaseRisk === 'LOW' ? 'success' : 'secondary'
                          }>
                            {cityData.diseaseRisk || 'UNKNOWN'}
                          </Badge>
                        </div>
                      </div>
                      <div className="mb-2">
                        <div className="d-flex justify-content-between">
                          <span>Total Disease Cases:</span>
                          <Badge bg="warning">{cityData.totalDiseaseCases || 0}</Badge>
                        </div>
                      </div>
                      <div className="mb-2">
                        <div className="d-flex justify-content-between">
                          <span>Irrigation Status:</span>
                          <Badge bg={cityData.irrigationStatus === 'NEEDED' ? 'danger' : 'success'}>
                            {cityData.irrigationStatus || 'OPTIMAL'}
                          </Badge>
                        </div>
                      </div>
                      <div>
                        <div className="d-flex justify-content-between">
                          <span>Active Regional Alerts:</span>
                          <Badge bg={cityData.activeAlerts > 0 ? 'danger' : 'success'}>
                            {cityData.activeAlerts || 0}
                          </Badge>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Comparison Info */}
              <Alert variant="success" className="mb-4">
                <CheckCircle size={20} className="me-2" />
                <strong>How to Use This Data:</strong>
                <div className="mt-2 small">
                  • <strong>My Farm Sensors:</strong> Shows real-time data from YOUR specific farm location (like a sensor in your backyard)
                  <br />
                  • <strong>City Weather:</strong> Shows averaged conditions across all farms in {user?.city} (like a weather forecast for your region)
                  <br />
                  • Compare both tabs to see if your farm conditions differ from the regional average
                </div>
              </Alert>
            </>
          )}
        </>
      )}
    </Container>
  );
};

export default MyFarm;
