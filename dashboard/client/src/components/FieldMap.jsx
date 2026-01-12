import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Form, Badge } from 'react-bootstrap';
import { MapPin, Droplets, Thermometer, Wind, Activity } from 'lucide-react';
import { dashboardAPI } from '../services/api';

const FieldMap = () => {
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityData, setCityData] = useState(null);

  useEffect(() => {
    fetchCities();
  }, []);

  useEffect(() => {
    if (selectedCity) {
      fetchCityData(selectedCity);
    }
  }, [selectedCity]);

  const fetchCities = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getCities();
      console.log('Cities response:', response);
      setCities(response.cities || []);
      if (response.cities && response.cities.length > 0) {
        setSelectedCity(response.cities[0]);
      }
    } catch (err) {
      console.error('Error fetching cities:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCityData = async (city) => {
    try {
      setCityData(null); // Clear previous data
      const response = await dashboardAPI.getCityStats(city);
      console.log('City data response for', city, ':', response);
      console.log('Stats array:', response.stats);
      console.log('First stat:', response.stats?.[0]);
      setCityData(response);
    } catch (err) {
      console.error('Error fetching city data:', err);
      setCityData(null);
    }
  };

  if (loading) {
    return (
      <Container fluid className="main-content">
        <div className="loading">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading field map...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="main-content">
      <div className="mb-4">
        <h2 className="fw-bold">Field Map</h2>
        <p className="text-muted">Geographic distribution of crop health metrics</p>
      </div>

      {/* City Selector */}
      <Row className="mb-4">
        <Col lg={4}>
          <Form.Group>
            <Form.Label className="fw-semibold">Select Location</Form.Label>
            <Form.Select
              value={selectedCity || ''}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="form-select-modern"
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      {/* City Grid Map */}
      <Row className="g-4 mb-4">
        {cities.map((city, index) => (
          <Col lg={3} md={4} sm={6} key={city}>
            <Card
              className={`location-card ${selectedCity === city ? 'selected' : ''}`}
              onClick={() => setSelectedCity(city)}
              style={{ cursor: 'pointer' }}
            >
              <Card.Body>
                <div className="d-flex align-items-center mb-3">
                  <div
                    className="icon-circle"
                    style={{
                      background: selectedCity === city ? '#2E7D32' : '#81C784',
                    }}
                  >
                    <MapPin size={24} color="white" />
                  </div>
                  <div className="ms-3">
                    <h5 className="mb-0">{city}</h5>
                    <Badge bg={selectedCity === city ? 'success' : 'secondary'}>
                      {selectedCity === city ? 'Selected' : 'Available'}
                    </Badge>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Selected City Details */}
      {selectedCity && !cityData && (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading city data...</span>
          </Spinner>
          <p className="mt-3">Loading data for {selectedCity}...</p>
        </div>
      )}

      {cityData && cityData.stats && cityData.stats.length === 0 && (
        <div className="alert alert-info">
          <h5>No Data Available</h5>
          <p>No statistics found for {selectedCity}. Please check if data exists in the database.</p>
        </div>
      )}

      {cityData && cityData.stats && cityData.stats.length > 0 && (
        <div key={selectedCity}>
          <h4 className="fw-bold mb-3">{selectedCity} - Detailed Metrics</h4>
          <Row className="g-4 mb-4">
            <Col lg={3} md={6}>
              <Card className="metric-card">
                <Card.Body>
                  <div className="d-flex align-items-center">
                    <div className="icon-circle" style={{ background: '#2196F3' }}>
                      <Droplets size={24} color="white" />
                    </div>
                    <div className="ms-3">
                      <p className="text-muted mb-1">Soil Moisture</p>
                      <h3 className="mb-0">
                        {cityData.stats?.[0]?.avg_soil_moisture_pct?.toFixed(1) || 'N/A'}
                        <span className="text-muted fs-6 ms-2">%</span>
                      </h3>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={3} md={6}>
              <Card className="metric-card">
                <Card.Body>
                  <div className="d-flex align-items-center">
                    <div className="icon-circle" style={{ background: '#FF5722' }}>
                      <Thermometer size={24} color="white" />
                    </div>
                    <div className="ms-3">
                      <p className="text-muted mb-1">Temperature</p>
                      <h3 className="mb-0">
                        {cityData.stats?.[0]?.avg_temp_c?.toFixed(1) || 'N/A'}
                        <span className="text-muted fs-6 ms-2">°C</span>
                      </h3>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={3} md={6}>
              <Card className="metric-card">
                <Card.Body>
                  <div className="d-flex align-items-center">
                    <div className="icon-circle" style={{ background: '#00BCD4' }}>
                      <Wind size={24} color="white" />
                    </div>
                    <div className="ms-3">
                      <p className="text-muted mb-1">Humidity</p>
                      <h3 className="mb-0">
                        {cityData.stats?.[0]?.avg_humidity_pct?.toFixed(1) || 'N/A'}
                        <span className="text-muted fs-6 ms-2">%</span>
                      </h3>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={3} md={6}>
              <Card className="metric-card">
                <Card.Body>
                  <div className="d-flex align-items-center">
                    <div className="icon-circle" style={{ background: '#4CAF50' }}>
                      <Activity size={24} color="white" />
                    </div>
                    <div className="ms-3">
                      <p className="text-muted mb-1">pH Level</p>
                      <h3 className="mb-0">
                        {cityData.stats?.[0]?.avg_soil_ph?.toFixed(1) || 'N/A'}
                      </h3>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Historical Data Table */}
          <Card>
            <Card.Header className="bg-white">
              <h5 className="mb-0 fw-semibold">Recent Measurements</h5>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Soil Moisture</th>
                      <th>Temperature</th>
                      <th>Humidity</th>
                      <th>pH Level</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cityData.stats?.slice(0, 10).map((stat, index) => (
                      <tr key={index}>
                        <td>{stat.data_date}</td>
                        <td>{stat.avg_soil_moisture_pct?.toFixed(1)}%</td>
                        <td>{stat.avg_temp_c?.toFixed(1)}°C</td>
                        <td>{stat.avg_humidity_pct?.toFixed(1)}%</td>
                        <td>{stat.avg_soil_ph?.toFixed(2)}</td>
                        <td>
                          <Badge
                            bg={
                              stat.avg_soil_moisture_pct > 40
                                ? 'success'
                                : stat.avg_soil_moisture_pct > 30
                                ? 'warning'
                                : 'danger'
                            }
                          >
                            {stat.avg_soil_moisture_pct > 40
                              ? 'Optimal'
                              : stat.avg_soil_moisture_pct > 30
                              ? 'Monitor'
                              : 'Critical'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </div>
      )}
    </Container>
  );
};

export default FieldMap;
