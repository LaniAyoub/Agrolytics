import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner } from 'react-bootstrap';
import { Droplets, Thermometer, Activity, AlertTriangle } from 'lucide-react';
import KPICard from './KPICard';
import ChartSection from './ChartSection';
import AlertsPanel from './AlertsPanel';
import { dashboardAPI } from '../services/api';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('🏠 Dashboard MOUNTED - This should NOT appear for farmers!');
    fetchDashboardData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => {
      console.log('🏠 Dashboard UNMOUNTED');
      clearInterval(interval);
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getSummary();
      console.log('📊 Dashboard Overview data received:', response);
      setData(response);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="loading">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <div className="alert alert-danger">
          <h5>Error</h5>
          <p>{error}</p>
          <button className="btn btn-primary mt-2" onClick={fetchDashboardData}>
            Retry
          </button>
        </div>
      </Container>
    );
  }

  const {
    avgSoilMoisture,
    avgTemperature,
    avgHumidity,
    diseaseRisk,
    totalDiseaseCases,
    irrigationStatus,
    activeAlerts,
  } = data || {};

  console.log('📊 Dashboard values:', {
    avgSoilMoisture,
    avgTemperature,
    avgHumidity,
    totalDiseaseCases,
    activeAlerts
  });

  // Since the API doesn't return arrays, we'll use mock data for charts
  const mockHistory = [
    { date: 'Mon', temperature: avgTemperature || 25, humidity: avgHumidity || 65 },
    { date: 'Tue', temperature: (avgTemperature || 25) + 1, humidity: (avgHumidity || 65) - 3 },
    { date: 'Wed', temperature: (avgTemperature || 25) - 1, humidity: (avgHumidity || 65) + 3 },
    { date: 'Thu', temperature: (avgTemperature || 25) + 2, humidity: (avgHumidity || 65) - 5 },
    { date: 'Fri', temperature: avgTemperature || 25, humidity: (avgHumidity || 65) - 1 },
    { date: 'Sat', temperature: (avgTemperature || 25) + 1, humidity: (avgHumidity || 65) - 2 },
    { date: 'Sun', temperature: avgTemperature || 25, humidity: avgHumidity || 65 },
  ];

  const mockDiseaseData = [
    { sector: 'North', riskScore: totalDiseaseCases ? totalDiseaseCases * 2 : 25 },
    { sector: 'South', riskScore: totalDiseaseCases ? totalDiseaseCases * 3 : 40 },
    { sector: 'East', riskScore: totalDiseaseCases ? totalDiseaseCases * 2.5 : 30 },
    { sector: 'West', riskScore: totalDiseaseCases ? totalDiseaseCases * 2.8 : 35 },
  ];

  const mockAlerts = [
    { id: 1, type: 'Low Moisture', severity: irrigationStatus === 'NEEDED' ? 'danger' : 'warning', message: `Soil moisture at ${avgSoilMoisture}%`, timestamp: new Date().toISOString() },
    { id: 2, type: 'Disease Risk', severity: diseaseRisk === 'HIGH' ? 'danger' : diseaseRisk === 'MEDIUM' ? 'warning' : 'info', message: `${totalDiseaseCases || 0} disease cases reported`, timestamp: new Date().toISOString() },
  ];

  return (
    <Container fluid className="main-content">
      <div className="mb-4">
        <h2 className="fw-bold">Dashboard Overview</h2>
        <p className="text-muted">Real-time monitoring of crop health and environmental conditions</p>
      </div>

      {/* KPI Cards */}
      <Row className="g-4 mb-4">
        <Col lg={3} md={6}>
          <KPICard
            title="Soil Moisture"
            value={avgSoilMoisture !== undefined ? parseFloat(avgSoilMoisture) : 0}
            unit="%"
            trend={2.5}
            status={avgSoilMoisture < 30 ? 'danger' : avgSoilMoisture > 0 ? 'success' : 'normal'}
            icon={<Droplets size={32} />}
          />
        </Col>
        <Col lg={3} md={6}>
          <KPICard
            title="Temperature"
            value={avgTemperature !== undefined ? parseFloat(avgTemperature) : 0}
            unit="°C"
            trend={-1.2}
            status="normal"
            icon={<Thermometer size={32} />}
          />
        </Col>
        <Col lg={3} md={6}>
          <KPICard
            title="Humidity"
            value={avgHumidity !== undefined ? parseFloat(avgHumidity) : 0}
            unit="%"
            trend={0}
            status="success"
            icon={<Activity size={32} />}
          />
        </Col>
        <Col lg={3} md={6}>
          <KPICard
            title="Disease Cases"
            value={totalDiseaseCases !== undefined ? totalDiseaseCases : 0}
            trend={5.3}
            status={diseaseRisk === 'HIGH' ? 'danger' : diseaseRisk === 'MEDIUM' ? 'warning' : 'success'}
            icon={<AlertTriangle size={32} />}
          />
        </Col>
      </Row>

      {/* Charts */}
      <ChartSection
        timeSeriesData={mockHistory}
        diseaseData={mockDiseaseData}
      />

      {/* Alerts Panel */}
      <Row>
        <Col lg={12}>
          <AlertsPanel alerts={mockAlerts} />
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
