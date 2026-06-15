// 首页/仪表盘组件
// 展示学习概览、统计数据和快捷入口

import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Statistic,
  Typography,
  Button,
  List,
  Avatar,
  Tag,
  Space,
  Progress
} from 'antd';
import {
  BookOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  PlayCircleOutlined,
  FolderOpenOutlined,
  TeamOutlined,
  RiseOutlined,
  HistoryOutlined
} from '@ant-design/icons';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { useAuth } from '../context/AuthContext.jsx';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartTitle,
  Tooltip,
  Legend,
  Filler
);

const { Title, Text } = Typography;

// 首页/仪表盘组件
function HomePage() {
  const { user } = useAuth();
  const [todayReview, setTodayReview] = useState(0);
  const [stats, setStats] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [chartData, setChartData] = useState(null);

  // 模拟数据加载
  useEffect(() => {
    // 模拟今日待复习卡片数
    setTodayReview(15);

    // 模拟学习统计数据
    setStats({
      totalCards: 328,
      mastered: 186,
      studyHours: 48.5,
      todayStudy: 3
    });

    // 模拟最近学习记录
    setRecentRecords([
      { id: 1, deckName: '英语四级词汇', cardCount: 20, time: '10:30', duration: '15分钟' },
      { id: 2, deckName: 'JavaScript基础', cardCount: 15, time: '09:15', duration: '12分钟' },
      { id: 3, deckName: '数据结构与算法', cardCount: 10, time: '昨天 20:00', duration: '10分钟' },
      { id: 4, deckName: 'React Hooks', cardCount: 25, time: '昨天 15:30', duration: '20分钟' },
      { id: 5, deckName: '日语N5语法', cardCount: 18, time: '昨天 08:45', duration: '14分钟' }
    ]);

    // 模拟掌握率趋势图数据
    const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    setChartData({
      labels,
      datasets: [
        {
          label: '掌握率 (%)',
          data: [65, 68, 72, 70, 75, 78, 82],
          borderColor: '#1890ff',
          backgroundColor: 'rgba(24, 144, 255, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#1890ff',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7
        }
      ]
    });
  }, []);

  // 图表配置
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: { size: 14 },
        bodyFont: { size: 13 }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function (value) {
            return value + '%';
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  // 计算掌握率
  const masteryRate = stats ? Math.round((stats.mastered / stats.totalCards) * 100) : 0;

  return (
    <div className="home-page">
      {/* 欢迎信息区域 */}
      <Card className="welcome-card" variant="outlined">
        <Row align="middle" justify="space-between">
          <Col>
            <Title level={3} className="welcome-title">
              你好，{user?.username || '学习者'}！👋
            </Title>
            <Text type="secondary" className="welcome-subtitle">
              今天是 {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
            </Text>
            <div className="today-review">
              <Space>
                <AlertCard
                  icon={<BookOutlined style={{ color: '#faad14' }} />}
                  title="今日待复习"
                  value={todayReview}
                  unit="张卡片"
                  type="warning"
                />
                <Button type="primary" size="large" icon={<PlayCircleOutlined />}>
                  开始学习
                </Button>
              </Space>
            </div>
          </Col>
          <Col className="quick-actions">
            <Space size="middle">
              <Button type="primary" size="large" icon={<PlayCircleOutlined />} className="action-btn">
                开始学习
              </Button>
              <Button size="large" icon={<FolderOpenOutlined />} className="action-btn">
                我的卡片组
              </Button>
              <Button size="large" icon={<TeamOutlined />} className="action-btn">
                社区
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 学习统计概览卡片 */}
      <Row gutter={[16, 16]} className="stats-row">
        <Col xs={12} sm={12} md={6}>
          <Card className="stat-card" variant="outlined">
            <Statistic
              title={<span className="stat-title"><BookOutlined /> 总卡片数</span>}
              value={stats?.totalCards || 0}
              className="stat-total"
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card className="stat-card" variant="outlined">
            <Statistic
              title={<span className="stat-title"><CheckCircleOutlined /> 已掌握</span>}
              value={stats?.mastered || 0}
              className="stat-mastered"
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card className="stat-card" variant="outlined">
            <Statistic
              title={<span className="stat-title"><ClockCircleOutlined /> 学习时长</span>}
              value={stats?.studyHours || 0}
              precision={1}
              suffix="小时"
              className="stat-hours"
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card className="stat-card" variant="outlined">
            <Statistic
              title={<span className="stat-title"><CalendarOutlined /> 今日学习</span>}
              value={stats?.todayStudy || 0}
              suffix="组"
              className="stat-today"
            />
          </Card>
        </Col>
      </Row>

      {/* 掌握率进度 */}
      <Card className="progress-card" variant="outlined">
        <div className="progress-header">
          <Space>
            <RiseOutlined className="progress-icon" />
            <Title level={5} className="progress-title">总体掌握进度</Title>
          </Space>
          <Text strong className="progress-percent">{masteryRate}%</Text>
        </div>
        <Progress
          percent={masteryRate}
          showInfo={false}
          strokeColor={{
            '0%': '#108ee9',
            '100%': '#87d068'
          }}
          size="large"
        />
      </Card>

      {/* 图表和最近记录区域 */}
      <Row gutter={[16, 16]} className="chart-row">
        {/* 掌握率趋势图 */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <span className="card-title">
                <RiseOutlined /> 掌握率趋势
              </span>
            }
            className="chart-card"
            variant="outlined"
          >
            <div className="chart-container" style={{ height: 300 }}>
              {chartData && <Line data={chartData} options={chartOptions} />}
            </div>
          </Card>
        </Col>

        {/* 最近学习记录 */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <span className="card-title">
                <HistoryOutlined /> 最近学习记录
              </span>
            }
            className="records-card"
            variant="outlined"
          >
            <List
              dataSource={recentRecords}
              renderItem={(item) => (
                <List.Item className="record-item">
                  <List.Item.Meta
                    avatar={<Avatar icon={<BookOutlined />} />}
                    title={
                      <Space className="record-title">
                        <span>{item.deckName}</span>
                        <Tag color="blue">{item.cardCount}张</Tag>
                      </Space>
                    }
                    description={
                      <div className="record-meta">
                        <Text type="secondary"><ClockCircleOutlined /> {item.time}</Text>
                        <Text type="secondary" className="record-duration">时长: {item.duration}</Text>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

// 警告卡片子组件
function AlertCard({ icon, title, value, unit, type }) {
  return (
    <div className={`alert-card alert-${type}`}>
      <div className="alert-icon">{icon}</div>
      <div className="alert-content">
        <Text type="secondary" className="alert-title">{title}</Text>
        <div className="alert-value">
          <span className="alert-number">{value}</span>
          <span className="alert-unit">{unit}</span>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
