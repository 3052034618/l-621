// 统计报告页面
// 展示用户学习统计数据和报告功能

import React, { useState } from 'react';
import { Card, Row, Col, Statistic, Button, Tabs, Table, Tag, Space, message, DatePicker, Select } from 'antd';
import { DownloadOutlined, FilePdfOutlined, BookOutlined, CheckCircleOutlined, ClockCircleOutlined, RiseOutlined } from '@ant-design/icons';
import { jsPDF } from 'jspdf';
import LineChart from '../components/Charts/LineChart.jsx';
import BarChart from '../components/Charts/BarChart.jsx';
import PieChart from '../components/Charts/PieChart.jsx';
import ProgressRing from '../components/Charts/ProgressRing.jsx';

const { RangePicker } = DatePicker;
const { Option } = Select;

// 统计报告页面
function StatsPage() {
  const [timeRange, setTimeRange] = useState('day');
  const [dateRange, setDateRange] = useState(null);

  // 概览统计数据
  const overviewStats = {
    totalCards: 1256,
    masteredCards: 892,
    totalStudyTime: 156.5,
    accuracyRate: 87.3
  };

  // 掌握率趋势数据
  const masteryTrendData = {
    day: {
      labels: ['1日', '2日', '3日', '4日', '5日', '6日', '7日'],
      datasets: [
        {
          label: '掌握率 (%)',
          data: [65, 68, 72, 70, 75, 78, 82],
          borderColor: '#1890ff',
          borderWidth: 2
        }
      ]
    },
    week: {
      labels: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周'],
      datasets: [
        {
          label: '掌握率 (%)',
          data: [55, 62, 68, 72, 78, 82],
          borderColor: '#1890ff',
          borderWidth: 2
        }
      ]
    },
    month: {
      labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
      datasets: [
        {
          label: '掌握率 (%)',
          data: [45, 52, 60, 68, 75, 82],
          borderColor: '#1890ff',
          borderWidth: 2
        }
      ]
    }
  };

  // 学习时长分布数据
  const studyTimeDistributionData = {
    labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    datasets: [
      {
        label: '学习时长 (分钟)',
        data: [45, 60, 30, 80, 55, 120, 90],
        backgroundColor: [
          '#1890ff',
          '#52c41a',
          '#faad14',
          '#f5222d',
          '#722ed1',
          '#13c2c2',
          '#eb2f96'
        ]
      }
    ]
  };

  // 卡片分类分布数据
  const categoryDistributionData = {
    labels: ['编程', '数学', '英语', '历史', '科学'],
    datasets: [
      {
        data: [350, 280, 220, 180, 150],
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

  // 周报告数据
  const weekReportColumns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date'
    },
    {
      title: '学习卡片',
      dataIndex: 'cards',
      key: 'cards'
    },
    {
      title: '学习时长',
      dataIndex: 'duration',
      key: 'duration'
    },
    {
      title: '正确率',
      dataIndex: 'accuracy',
      key: 'accuracy',
      render: (text) => <Tag color="green">{text}%</Tag>
    }
  ];

  const weekReportData = [
    { key: '1', date: '2024-01-08', cards: 45, duration: '45分钟', accuracy: 88 },
    { key: '2', date: '2024-01-09', cards: 60, duration: '60分钟', accuracy: 92 },
    { key: '3', date: '2024-01-10', cards: 30, duration: '30分钟', accuracy: 85 },
    { key: '4', date: '2024-01-11', cards: 80, duration: '80分钟', accuracy: 90 },
    { key: '5', date: '2024-01-12', cards: 55, duration: '55分钟', accuracy: 87 },
    { key: '6', date: '2024-01-13', cards: 120, duration: '120分钟', accuracy: 95 },
    { key: '7', date: '2024-01-14', cards: 90, duration: '90分钟', accuracy: 89 }
  ];

  // 月报告数据
  const monthReportColumns = [
    {
      title: '周次',
      dataIndex: 'week',
      key: 'week'
    },
    {
      title: '学习卡片',
      dataIndex: 'cards',
      key: 'cards'
    },
    {
      title: '总时长',
      dataIndex: 'totalDuration',
      key: 'totalDuration'
    },
    {
      title: '平均正确率',
      dataIndex: 'avgAccuracy',
      key: 'avgAccuracy',
      render: (text) => <Tag color="blue">{text}%</Tag>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (text) => (
        <Tag color={text === '进步' ? 'green' : 'orange'}>{text}</Tag>
      )
    }
  ];

  const monthReportData = [
    { key: '1', week: '第1周', cards: 320, totalDuration: '5.2小时', avgAccuracy: 86, status: '进步' },
    { key: '2', week: '第2周', cards: 380, totalDuration: '6.5小时', avgAccuracy: 88, status: '进步' },
    { key: '3', week: '第3周', cards: 350, totalDuration: '5.8小时', avgAccuracy: 85, status: '持平' },
    { key: '4', week: '第4周', cards: 420, totalDuration: '7.0小时', avgAccuracy: 91, status: '进步' }
  ];

  // 导出PDF报告
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('学习统计报告', 105, 20);
    doc.setFontSize(12);
    doc.text(`报告生成时间: ${new Date().toLocaleDateString()}`, 20, 40);
    doc.text(`总卡片数: ${overviewStats.totalCards}`, 20, 55);
    doc.text(`已掌握: ${overviewStats.masteredCards}`, 20, 70);
    doc.text(`学习时长: ${overviewStats.totalStudyTime} 小时`, 20, 85);
    doc.text(`正确率: ${overviewStats.accuracyRate}%`, 20, 100);
    doc.save('学习统计报告.pdf');
    message.success('PDF报告导出成功');
  };

  // 导出数据
  const handleExportData = () => {
    const data = {
      overview: overviewStats,
      weekReport: weekReportData,
      monthReport: monthReportData,
      exportTime: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '学习数据.json';
    a.click();
    URL.revokeObjectURL(url);
    message.success('数据导出成功');
  };

  const tabItems = [
    {
      key: 'week',
      label: '周报告',
      children: (
        <Table
          columns={weekReportColumns}
          dataSource={weekReportData}
          pagination={false}
        />
      )
    },
    {
      key: 'month',
      label: '月报告',
      children: (
        <Table
          columns={monthReportColumns}
          dataSource={monthReportData}
          pagination={false}
        />
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>学习统计报告</h2>
        <Space>
          <Button icon={<DownloadOutlined} onClick={handleExportData}>导出数据</Button>
          <Button type="primary" icon={<FilePdfOutlined} onClick={handleExportPDF}>导出PDF报告</Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
            title="总卡片数"
            value={overviewStats.totalCards}
            prefix={<BookOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
            title="已掌握"
            value={overviewStats.masteredCards}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: '#52c41a' }}
            suffix={<span style={{ fontSize: 14, color: '#999' }}>
              掌握率 {(overviewStats.masteredCards / overviewStats.totalCards * 100).toFixed(1)}%
            </span>}
          />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
            title="学习时长"
            value={overviewStats.totalStudyTime}
            precision={1}
            prefix={<ClockCircleOutlined />}
            valueStyle={{ color: '#faad14' }}
            suffix="小时"
          />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
            title="正确率"
            value={overviewStats.accuracyRate}
            precision={1}
            prefix={<RiseOutlined />}
            valueStyle={{ color: '#722ed1' }}
            suffix="%"
          />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title="掌握率趋势"
            extra={
              <Select
                value={timeRange}
                onChange={setTimeRange}
                style={{ width: 120 }}
              >
                <Option value="day">按天</Option>
                <Option value="week">按周</Option>
                <Option value="month">按月</Option>
              </Select>
            }
          >
            <LineChart data={masteryTrendData[timeRange]} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="总体掌握进度" style={{ height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <ProgressRing
                progress={(overviewStats.masteredCards / overviewStats.totalCards * 100)}
                size={180}
                strokeWidth={12}
                color="#52c41a"
                label={`${overviewStats.masteredCards}`}
                subLabel="已掌握"
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="学习时长分布">
            <BarChart data={studyTimeDistributionData} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="卡片分类分布">
            <PieChart data={categoryDistributionData} />
          </Card>
        </Col>
      </Row>

      <Card title="学习报告" style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <RangePicker onChange={(dates) => setDateRange(dates)} />
        </div>
        <Tabs items={tabItems} defaultActiveKey="week" />
      </Card>
    </div>
  );
}

export default StatsPage;
