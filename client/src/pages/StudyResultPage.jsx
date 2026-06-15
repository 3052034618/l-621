// 学习结果页面组件
// 展示本次学习的统计数据和结果

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Typography,
  Card,
  Button,
  Statistic,
  Row,
  Col,
  Divider,
  Progress,
  Space,
  Result
} from 'antd';
import {
  HomeOutlined,
  PlayCircleOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

// 注册 Chart.js 组件
ChartJS.register(ArcElement, Tooltip, Legend);

const { Title, Paragraph } = Typography;

// 学习结果页面组件
function StudyResultPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // 获取学习结果数据
  const { results, totalCards, elapsedTime } = location.state || {
    results: { forgotten: 0, vague: 0, mastered: 0 },
    totalCards: 0,
    elapsedTime: 0
  };

  // 计算总数
  const total = results.forgotten + results.vague + results.mastered;
  
  // 计算正确率（掌握的比例）
  const accuracy = total > 0 ? Math.round((results.mastered / total) * 100) : 0;

  // 格式化时间
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins} 分 ${secs} 秒`;
    }
    return `${secs} 秒`;
  };

  // 获取评价
  const getEvaluation = () => {
    if (accuracy >= 90) return { status: 'success', title: '太棒了！', subTitle: '你已经完全掌握了这些知识！' };
    if (accuracy >= 70) return { status: 'success', title: '做得不错！', subTitle: '继续保持，你会做得更好！' };
    if (accuracy >= 50) return { status: 'warning', title: '还需要加油！', subTitle: '建议多复习一下遗忘的卡片。' };
    return { status: 'warning', title: '需要更多练习！', subTitle: '别灰心，多复习几次就会掌握的。' };
  };

  const evaluation = getEvaluation();

  // 饼图数据
  const pieData = {
    labels: ['遗忘', '模糊', '掌握'],
    datasets: [
      {
        data: [results.forgotten, results.vague, results.mastered],
        backgroundColor: ['#ff4d4f', '#faad14', '#52c41a'],
        borderColor: ['#ff4d4f', '#faad14', '#52c41a'],
        borderWidth: 2,
      },
    ],
  };

  // 饼图配置
  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          font: {
            size: 14
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const value = context.raw;
            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
            return `${context.label}: ${value} 张 (${percentage}%)`;
          }
        }
      }
    }
  };

  // 返回首页
  const handleBackHome = () => {
    navigate('/study');
  };

  // 继续学习
  const handleContinueStudy = () => {
    navigate('/study');
  };

  return (
    <div style={{ padding: '20px 0', maxWidth: 900, margin: '0 auto' }}>
      {/* 学习结果标题 */}
      <Result
        status={evaluation.status}
        icon={<TrophyOutlined />}
        title={evaluation.title}
        subTitle={evaluation.subTitle}
      />

      {/* 核心统计数据 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="学习时长"
              value={formatTime(elapsedTime)}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ fontSize: 16 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="复习卡片"
              value={total}
              suffix="张"
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="正确率"
              value={accuracy}
              suffix="%"
              valueStyle={{ color: accuracy >= 70 ? '#52c41a' : '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="学习效率"
              value={total > 0 ? Math.round(elapsedTime / total) : 0}
              suffix="秒/张"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        {/* 左侧：各等级数量 */}
        <Col xs={24} lg={12}>
          <Card title="本次学习详情">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
                    ❌ 遗忘
                  </span>
                  <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
                    {results.forgotten} 张 ({total > 0 ? Math.round((results.forgotten / total) * 100) : 0}%)
                  </span>
                </div>
                <Progress
                  percent={total > 0 ? Math.round((results.forgotten / total) * 100) : 0}
                  showInfo={false}
                  strokeColor="#ff4d4f"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#faad14', fontWeight: 'bold' }}>
                    ⚠️ 模糊
                  </span>
                  <span style={{ color: '#faad14', fontWeight: 'bold' }}>
                    {results.vague} 张 ({total > 0 ? Math.round((results.vague / total) * 100) : 0}%)
                  </span>
                </div>
                <Progress
                  percent={total > 0 ? Math.round((results.vague / total) * 100) : 0}
                  showInfo={false}
                  strokeColor="#faad14"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
                    ✅ 掌握
                  </span>
                  <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
                    {results.mastered} 张 ({total > 0 ? Math.round((results.mastered / total) * 100) : 0}%)
                  </span>
                </div>
                <Progress
                  percent={total > 0 ? Math.round((results.mastered / total) * 100) : 0}
                  showInfo={false}
                  strokeColor="#52c41a"
                />
              </div>
            </Space>
          </Card>
        </Col>

        {/* 右侧：饼图 */}
        <Col xs={24} lg={12}>
          <Card title="学习结果分布">
            <div style={{ height: 300 }}>
              {total > 0 ? (
                <Pie data={pieData} options={pieOptions} />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#999' }}>
                  暂无学习数据
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      <Divider />

      {/* 学习建议 */}
      <Card title="学习建议" style={{ marginBottom: 24 }}>
        {results.forgotten > 0 && (
          <Paragraph>
            📚 有 <strong style={{ color: '#ff4d4f' }}>{results.forgotten}</strong> 张卡片被遗忘了，建议尽快安排复习。
          </Paragraph>
        )}
        {results.vague > 0 && (
          <Paragraph>
            💡 有 <strong style={{ color: '#faad14' }}>{results.vague}</strong> 张卡片记忆模糊，建议在下次复习时重点关注。
          </Paragraph>
        )}
        {results.mastered > 0 && (
          <Paragraph>
            🎉 恭喜！你已经掌握了 <strong style={{ color: '#52c41a' }}>{results.mastered}</strong> 张卡片，继续保持！
          </Paragraph>
        )}
        <Paragraph>
          ⏰ 根据艾宾浩斯遗忘曲线，建议在 1 天、3 天、7 天、15 天、30 天后分别进行复习。
        </Paragraph>
      </Card>

      {/* 操作按钮 */}
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Button
            size="large"
            icon={<HomeOutlined />}
            onClick={handleBackHome}
            block
            style={{ height: 50, fontSize: 16 }}
          >
            返回学习主页
          </Button>
        </Col>
        <Col xs={24} sm={12}>
          <Button
            type="primary"
            size="large"
            icon={<PlayCircleOutlined />}
            onClick={handleContinueStudy}
            block
            style={{ height: 50, fontSize: 16 }}
          >
            继续学习
          </Button>
        </Col>
      </Row>
    </div>
  );
}

export default StudyResultPage;
