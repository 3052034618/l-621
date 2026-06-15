// 学习会话页面组件
// 展示卡片、处理评分、记录学习进度

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Typography,
  Card,
  Button,
  Progress,
  Space,
  Modal,
  Statistic,
  Row,
  Col,
  Tag
} from 'antd';
import {
  ArrowLeftOutlined,
  EyeOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  StopOutlined
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;
const { confirm } = Modal;

// 模拟卡片数据
const mockCards = [
  { id: 1, front: 'What is React?', back: 'React is a JavaScript library for building user interfaces.' },
  { id: 2, front: 'What is JSX?', back: 'JSX is a syntax extension for JavaScript that allows writing HTML-like code in JavaScript.' },
  { id: 3, front: 'What is a component?', back: 'A component is a reusable, self-contained building block for React UIs.' },
  { id: 4, front: 'What is useState?', back: 'useState is a React Hook that allows adding state to functional components.' },
  { id: 5, front: 'What is useEffect?', back: 'useEffect is a React Hook that allows performing side effects in functional components.' },
  { id: 6, front: 'What is virtual DOM?', back: 'Virtual DOM is a lightweight copy of the actual DOM used by React for efficient updates.' },
  { id: 7, front: 'What is props?', back: 'Props are read-only data passed from parent to child components.' },
  { id: 8, front: 'What is state?', back: 'State is mutable data managed within a component that affects rendering.' },
];

// 学习会话页面组件
function StudySessionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // 卡片组ID和学习模式
  const deckId = searchParams.get('deckId');
  const mode = searchParams.get('mode');
  
  // 当前卡片索引
  const [currentIndex, setCurrentIndex] = useState(0);
  // 是否显示背面（答案）
  const [isFlipped, setIsFlipped] = useState(false);
  // 学习结果统计
  const [results, setResults] = useState({
    forgotten: 0,
    vague: 0,
    mastered: 0
  });
  // 计时器（秒）
  const [elapsedTime, setElapsedTime] = useState(0);
  // 计时器引用
  const timerRef = useRef(null);
  // 卡片列表
  const [cards] = useState(mockCards);

  // 启动计时器
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // 格式化时间显示
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 当前卡片
  const currentCard = cards[currentIndex];
  // 学习进度
  const progress = Math.round(((currentIndex + (isFlipped ? 0.5 : 0)) / cards.length) * 100);

  // 显示答案
  const handleShowAnswer = () => {
    setIsFlipped(true);
  };

  // 处理评分
  const handleRating = (rating) => {
    // 更新结果统计
    setResults(prev => ({
      ...prev,
      [rating]: prev[rating] + 1
    }));

    // 如果是最后一张卡片，跳转到结果页面
    if (currentIndex === cards.length - 1) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      navigate('/study/result', {
        state: {
          results: {
            ...results,
            [rating]: results[rating] + 1
          },
          totalCards: cards.length,
          elapsedTime
        }
      });
    } else {
      // 下一张卡片
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  // 结束学习
  const handleEndStudy = () => {
    confirm({
      title: '确认结束学习？',
      icon: <ExclamationCircleOutlined />,
      content: `您已学习 ${currentIndex} 张卡片，确定要结束本次学习吗？`,
      okText: '结束学习',
      cancelText: '继续学习',
      onOk() {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        navigate('/study/result', {
          state: {
            results,
            totalCards: currentIndex,
            elapsedTime
          }
        });
      }
    });
  };

  // 返回学习页面
  const handleBack = () => {
    confirm({
      title: '确认返回？',
      icon: <ExclamationCircleOutlined />,
      content: '返回后当前学习进度将会丢失，确定返回吗？',
      okText: '确认返回',
      cancelText: '继续学习',
      onOk() {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        navigate('/study');
      }
    });
  };

  return (
    <div style={{ padding: '20px 0', maxWidth: 800, margin: '0 auto' }}>
      {/* 顶部导航栏 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={handleBack}
        >
          返回
        </Button>
        
        <Space size="large">
          <Tag color="blue" style={{ fontSize: 14, padding: '4px 12px' }}>
            <ClockCircleOutlined style={{ marginRight: 4 }} />
            {formatTime(elapsedTime)}
          </Tag>
          <Tag color="geekblue" style={{ fontSize: 14, padding: '4px 12px' }}>
            {currentIndex + 1} / {cards.length}
          </Tag>
        </Space>

        <Button
          danger
          icon={<StopOutlined />}
          onClick={handleEndStudy}
        >
          结束学习
        </Button>
      </div>

      {/* 进度条 */}
      <Progress
        percent={progress}
        showInfo={false}
        strokeColor={{
          '0%': '#108ee9',
          '100%': '#87d068',
        }}
        style={{ marginBottom: 24 }}
      />

      {/* 卡片区域 */}
      <div
        style={{
          perspective: '1000px',
          marginBottom: 24,
          height: 400
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transition: 'transform 0.6s',
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
          }}
        >
          {/* 卡片正面 */}
          <Card
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backfaceVisibility: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              textAlign: 'center',
              padding: 40
            }}
          >
            <div>
              <Tag color="blue" style={{ marginBottom: 16 }}>问题</Tag>
              <Title level={3} style={{ marginBottom: 24 }}>
                {currentCard?.front}
              </Title>
            </div>
          </Card>

          {/* 卡片背面 */}
          <Card
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              textAlign: 'center',
              padding: 40,
              background: '#f6ffed'
            }}
          >
            <div>
              <Tag color="green" style={{ marginBottom: 16 }}>答案</Tag>
              <Paragraph style={{ fontSize: 18, lineHeight: 1.8 }}>
                {currentCard?.back}
              </Paragraph>
            </div>
          </Card>
        </div>
      </div>

      {/* 操作按钮区域 */}
      {!isFlipped ? (
        <Button
          type="primary"
          size="large"
          icon={<EyeOutlined />}
          onClick={handleShowAnswer}
          block
          style={{ height: 50, fontSize: 16 }}
        >
          显示答案
        </Button>
      ) : (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Button
              danger
              size="large"
              icon={<CloseCircleOutlined />}
              onClick={() => handleRating('forgotten')}
              block
              style={{ height: 60, fontSize: 16 }}
            >
              遗忘
            </Button>
          </Col>
          <Col xs={24} sm={8}>
            <Button
              size="large"
              icon={<ExclamationCircleOutlined />}
              onClick={() => handleRating('vague')}
              block
              style={{ height: 60, fontSize: 16, background: '#faad14', borderColor: '#faad14', color: 'white' }}
            >
              模糊
            </Button>
          </Col>
          <Col xs={24} sm={8}>
            <Button
              type="primary"
              size="large"
              icon={<CheckCircleOutlined />}
              onClick={() => handleRating('mastered')}
              block
              style={{ height: 60, fontSize: 16, background: '#52c41a', borderColor: '#52c41a' }}
            >
              掌握
            </Button>
          </Col>
        </Row>
      )}

      {/* 本次学习统计 */}
      <Card size="small" style={{ marginTop: 24 }}>
        <Row gutter={16}>
          <Col span={8}>
            <Statistic
              title="遗忘"
              value={results.forgotten}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="模糊"
              value={results.vague}
              valueStyle={{ color: '#faad14' }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="掌握"
              value={results.mastered}
              valueStyle={{ color: '#52c41a' }}
            />
          </Col>
        </Row>
      </Card>
    </div>
  );
}

export default StudySessionPage;
