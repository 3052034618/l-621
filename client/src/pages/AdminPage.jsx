// 管理员后台首页
// 展示平台整体统计数据和活跃度趋势

import React from 'react';
import { Card, Row, Col, Statistic, Alert, Space, Tag } from 'antd';
import { UserOutlined, AppstoreOutlined, FileTextOutlined, ClockCircleOutlined, BellOutlined } from '@ant-design/icons';
import LineChart from '../components/Charts/LineChart.jsx';
import BarChart from '../components/Charts/BarChart.jsx';

// 管理员后台首页
function AdminPage() {
  // 平台统计数据
  const platformStats = {
    userCount: 2856,
    deckCount: 456,
    cardCount: 18932,
    todayStudyTime: 1256.5
  };

  // 待审核数量
  const pendingCount = {
    pendingDecks: 23,
    pendingReports: 8
  };

  // 活跃度趋势数据
  const activityTrendData = {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
    datasets: [
      {
        label: '活跃用户数',
        data: [1200, 1350, 1500, 1680, 1890, 2100],
        borderColor: '#1890ff',
        borderWidth: 2
      },
      {
        label: '学习人次',
        data: [3500, 4200, 4800, 5500, 6200, 7000],
        borderColor: '#52c41a',
        borderWidth: 2
      }
    ]
  };

  // 学习时长分布数据
  const studyTimeData = {
    labels: ['0-30分钟', '30-60分钟', '1-2小时', '2-3小时', '3小时以上'],
    datasets: [
      {
        label: '用户数',
        data: [856, 1024, 658, 256, 62],
        backgroundColor: [
          '#1890ff',
          '#52c41a',
          '#faad14',
          '#f5222d',
          '#722ed1'
        ]
      }
    ]
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>管理员后台</h2>

      {pendingCount.pendingDecks > 0 && (
        <Alert
          message="待审核提醒"
          description={`当前有 ${pendingCount.pendingDecks} 个卡片组等待审核，请及时处理"
          type="warning"
          showIcon
          icon={<BellOutlined />}
          style={{ marginBottom: 16 }}
          action={
            <a href="/admin/review">立即处理</a>
          }
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="注册用户数"
              value={platformStats.userCount}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
              suffix={<Tag color="green">+128</Tag>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="卡片组总数"
              value={platformStats.deckCount}
              prefix={<AppstoreOutlined />}
              valueStyle={{ color: '#52c41a' }}
              suffix={<Tag color="blue">+45</Tag>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="卡片总数"
              value={platformStats.cardCount}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#faad14' }}
              suffix={<Tag color="purple">+328</Tag>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日学习时长"
              value={platformStats.todayStudyTime}
              precision={1}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
              suffix="小时"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="平台活跃度趋势">
            <LineChart data={activityTrendData} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="待审核统计" style={{ height: '100%' }}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div style={{ textAlign: 'center' }}>
                <Statistic
                  title="待审核卡片组"
                  value={pendingCount.pendingDecks}
                  valueStyle={{ color: '#faad14', fontSize: 48 }}
                />
                <div style={{ marginTop: 8 }}>
                  <Tag color="orange">需要及时处理</Tag>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <Statistic
                  title="待处理举报"
                  value={pendingCount.pendingReports}
                  valueStyle={{ color: '#f5222d', fontSize: 48 }}
                />
                <div style={{ marginTop: 8 }}>
                  <Tag color="red">需要及时处理</Tag>
                </div>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="用户学习时长分布">
            <BarChart data={studyTimeData} horizontal />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default AdminPage;
