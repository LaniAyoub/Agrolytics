import React from 'react';
import { Card, Row, Col } from 'react-bootstrap';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const ChartSection = ({ timeSeriesData = [], diseaseData = [] }) => {
  // Default data if empty
  const defaultTimeSeries = [
    { date: 'Mon', temperature: 25, humidity: 65 },
    { date: 'Tue', temperature: 26, humidity: 62 },
    { date: 'Wed', temperature: 24, humidity: 68 },
    { date: 'Thu', temperature: 27, humidity: 60 },
    { date: 'Fri', temperature: 25, humidity: 64 },
    { date: 'Sat', temperature: 26, humidity: 63 },
    { date: 'Sun', temperature: 25, humidity: 66 },
  ];

  const defaultDiseaseData = [
    { sector: 'North', riskScore: 25 },
    { sector: 'South', riskScore: 40 },
    { sector: 'East', riskScore: 30 },
    { sector: 'West', riskScore: 35 },
  ];

  const timeData = timeSeriesData && timeSeriesData.length > 0 ? timeSeriesData : defaultTimeSeries;
  const diseaseDataChart = diseaseData && diseaseData.length > 0 ? diseaseData : defaultDiseaseData;

  return (
    <Row className="g-4 mb-4">
      {/* Temperature vs Humidity Line Chart */}
      <Col lg={6}>
        <div className="chart-container">
          <h5 className="chart-title">Temperature & Humidity Trends</h5>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeData}>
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
                dataKey="temperature"
                stroke="#2E7D32"
                strokeWidth={3}
                dot={{ fill: '#2E7D32', r: 4 }}
                name="Temperature (°C)"
              />
              <Line
                type="monotone"
                dataKey="humidity"
                stroke="#81C784"
                strokeWidth={3}
                dot={{ fill: '#81C784', r: 4 }}
                name="Humidity (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Col>

      {/* Disease Risk Bar Chart */}
      <Col lg={6}>
        <div className="chart-container">
          <h5 className="chart-title">Disease Risk by Sector</h5>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={diseaseDataChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
              <XAxis
                dataKey="sector"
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
              <Bar
                dataKey="riskScore"
                fill="#2E7D32"
                radius={[8, 8, 0, 0]}
                name="Risk Score"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Col>
    </Row>
  );
};

export default ChartSection;
