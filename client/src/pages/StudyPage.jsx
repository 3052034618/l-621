// 学习页面组件
// 用于选择卡片组和学习模式，开始学习

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Card,
  Select,
  Radio,
  Button,
  Progress,
  Space,
  Statistic,
  Row,
  Col,
  Divider,
  message
} from 'antd';
import { BookOutlined, PlayCircleOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;
const { Option } = Select;
const { Group, Button: RadioButton } = Radio;

// 模拟卡片组数据
const mockDecks = [
  { id: 1, name: '英语四级核心词汇', totalCards: 500, newCards: 50, reviewCards: 120, masteredCards: 330 },
  { id: 2, name: 'JavaScript 高级编程', totalCards: 200, newCards: 30, reviewCards: 80, masteredCards: 90 },
  { id: 3, name: '数据结构与算法', totalCards: 150, newCards: 20, reviewCards: 60, masteredCards: 70 },
  { id: 4, name: 'React 面试宝典', totalCards: 180, newCards: 45, reviewCards: 90, masteredCards: 45 },
];

// 学习页面组件
function StudyPage() {
  const navigate = useNavigate();
  
  // 选中的卡片组ID
  const [selectedDeck, setSelectedDeck] = useState(null);
  // 学习模式：new-复习新卡片, review-复习待复习, mixed-混合模式
  const [studyMode, setStudyMode] = useState('mixed');

  // 获取当前选中的卡片组信息
  const currentDeck = mockDecks.find(deck => deck.id === selectedDeck);

  // 计算学习进度
  const progress = currentDeck
    ? Math.round((currentDeck.masteredCards / currentDeck.totalCards) * 100)
    : 0;

  // 开始学习
  const handleStartStudy = () => {
    if (!selectedDeck) {
      message.warning('请先选择要学习的卡片组');
      return;
    }
    // 跳转到学习会话页面，传递卡片组ID和学习模式
    navigate(`/study/session?deckId=${selectedDeck}&mode=${studyMode}`);
  };

  return (
    <div style={{ padding: '20px 0' }}>
      {/* 页面标题 */}
      <Title level={2} style={{ marginBottom: 24 }}>
        <BookOutlined style={{ marginRight: 12 }} />
        开始学习
      </Title>

      <Row gutter={[24, 24]}>
        {/* 左侧：选择卡片组和学习模式 */}
        <Col xs={24} lg={14}>
          {/* 选择卡片组 */}
          <Card title="选择卡片组" style={{ marginBottom: 24 }}>
            <Select
              placeholder="请选择要学习的卡片组"
              style={{ width: '100%', marginBottom: 16 }}
              size="large"
              value={selectedDeck}
              onChange={setSelectedDeck}
            >
              {mockDecks.map(deck => (
                <Option key={deck.id} value={deck.id}>
                  {deck.name} ({deck.totalCards} 张卡片)
                </Option>
              ))}
            </Select>

            {currentDeck && (
              <div>
                <Row gutter={16}>
                  <Col span={8}>
                    <Statistic
                      title="新卡片"
                      value={currentDeck.newCards}
                      prefix={<BookOutlined />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="待复习"
                      value={currentDeck.reviewCards}
                      prefix={<ClockCircleOutlined />}
                      valueStyle={{ color: '#faad14' }}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="已掌握"
                      value={currentDeck.masteredCards}
                      prefix={<CheckCircleOutlined />}
                      valueStyle={{ color: '#52c41a' }}
                    />
                  </Col>
                </Row>
                <Divider style={{ margin: '16px 0' }} />
                <div>
                  <Paragraph style={{ marginBottom: 8 }}>
                    学习进度：{progress}%
                  </Paragraph>
                  <Progress percent={progress} status="active" />
                </div>
              </div>
            )}
          </Card>

          {/* 选择学习模式 */}
          <Card title="选择学习模式" style={{ marginBottom: 24 }}>
            <Radio.Group
              value={studyMode}
              onChange={(e) => setStudyMode(e.target.value)}
              style={{ width: '100%' }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Radio.Button value="new" style={{ height: 'auto', padding: '12px 16px', width: '100%' }}>
                  <div style={{ textAlign: 'left' }}>
                    <strong>复习新卡片</strong>
                    <Paragraph style={{ margin: '4px 0 0 0', color: '#666' }}>
                      只学习尚未开始的新卡片
                    </Paragraph>
                  </div>
                </Radio.Button>
                <Radio.Button value="review" style={{ height: 'auto', padding: '12px 16px', width: '100%' }}>
                  <div style={{ textAlign: 'left' }}>
                    <strong>复习待复习</strong>
                    <Paragraph style={{ margin: '4px 0 0 0', color: '#666' }}>
                      只复习需要巩固的卡片
                    </Paragraph>
                  </div>
                </Radio.Button>
                <Radio.Button value="mixed" style={{ height: 'auto', padding: '12px 16px', width: '100%' }}>
                  <div style={{ textAlign: 'left' }}>
                    <strong>混合模式</strong>
                    <Paragraph style={{ margin: '4px 0 0 0', color: '#666' }}>
                      新卡片和复习卡片混合学习（推荐）
                    </Paragraph>
                  </div>
                </Radio.Button>
              </Space>
            </Radio.Group>
          </Card>

          {/* 开始学习按钮 */}
          <Button
            type="primary"
            size="large"
            icon={<PlayCircleOutlined />}
            onClick={handleStartStudy}
            block
            style={{ height: 50, fontSize: 16 }}
          >
            开始学习
          </Button>
        </Col>

        {/* 右侧：学习统计 */}
        <Col xs={24} lg={10}>
          <Card title="今日学习统计">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic title="已学习卡片" value={25} />
              </Col>
              <Col span={12}>
                <Statistic title="学习时长(分钟)" value={45} />
              </Col>
              <Col span={12}>
                <Statistic title="正确率" value={85} suffix="%" />
              </Col>
              <Col span={12}>
                <Statistic title="连续学习" value={7} suffix="天" />
              </Col>
            </Row>
          </Card>

          <Card title="学习建议" style={{ marginTop: 24 }}>
            <Paragraph>
              💡 每天坚持学习 30-60 分钟效果最佳
            </Paragraph>
            <Paragraph>
              🔄 及时复习有助于长期记忆
            </Paragraph>
            <Paragraph>
              📝 对于难以掌握的卡片，可以添加自己的笔记
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default StudyPage;
