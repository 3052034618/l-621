// 卡片组详情页面
// 展示卡片组的详细信息、学习进度和卡片列表

import React, { useState } from 'react';
import { Card, Button, Progress, Table, Space, Typography, Tag, Modal, message, Checkbox, Row, Col, Upload, Divider, Popconfirm } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, ShareAltOutlined, DeleteOutlined, DownloadOutlined, BookOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import jsPDF from 'jspdf';
import CardItem from '../components/Card/CardItem.jsx';

const { Title, Text } = Typography;
const { CheckableTag } = Tag;

// 模拟卡片组数据
const mockDeck = {
  id: 1,
  name: '英语四级核心词汇',
  description: '包含英语四级考试核心词汇，共500个高频单词',
  category: '语言学习',
  cardCount: 500,
  progress: 65,
  cover: 'https://picsum.photos/800/300?random=1',
  tags: ['英语', '四级', '词汇'],
  isPublished: false,
  createdAt: '2024-01-15',
  lastStudyAt: '2024-03-20'
};

// 模拟卡片数据
const mockCards = [
  {
    id: 1,
    front: {
      text: 'abandon',
      image: '',
      audio: ''
    },
    back: {
      text: 'v. 放弃，抛弃；遗弃，丢弃',
      image: '',
      audio: ''
    },
    hint: 'a + band + on',
    difficulty: 'easy',
    mastered: true
  },
  {
    id: 2,
    front: {
      text: 'ability',
      image: '',
      audio: ''
    },
    back: {
      text: 'n. 能力，本领；才能，才智',
      image: '',
      audio: ''
    },
    hint: 'able + ity',
    difficulty: 'easy',
    mastered: true
  },
  {
    id: 3,
    front: {
      text: 'abroad',
      image: 'https://picsum.photos/200/150?random=3',
      audio: ''
    },
    back: {
      text: 'adv. 在国外，到国外；广为流传',
      image: '',
      audio: ''
    },
    hint: 'ab + road',
    difficulty: 'medium',
    mastered: false
  },
  {
    id: 4,
    front: {
      text: 'absolute',
      image: '',
      audio: ''
    },
    back: {
      text: 'adj. 绝对的，完全的；不受限制的',
      image: '',
      audio: ''
    },
    hint: 'ab + solute',
    difficulty: 'medium',
    mastered: false
  },
  {
    id: 5,
    front: {
      text: 'absorb',
      image: '',
      audio: ''
    },
    back: {
      text: 'v. 吸收；使全神贯注；把...并入',
      image: '',
      audio: ''
    },
    hint: 'ab + sorb',
    difficulty: 'hard',
    mastered: false
  }
];

// 难度颜色映射
const difficultyColors = {
  easy: 'green',
  medium: 'gold',
  hard: 'red'
};

// 难度文本映射
const difficultyTexts = {
  easy: '简单',
  medium: '中等',
  hard: '困难'
};

// 卡片组详情页面组件
function DeckDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [deck] = useState(mockDeck);
  const [cards, setCards] = useState(mockCards);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [publishModalVisible, setPublishModalVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 表格列配置
  const columns = [
    {
      title: '序号',
      key: 'index',
      width: 60,
      render: (text, record, index) => index + 1
    },
    {
      title: '正面内容',
      dataIndex: ['front', 'text'],
      key: 'frontText',
      ellipsis: true
    },
    {
      title: '背面内容',
      dataIndex: ['back', 'text'],
      key: 'backText',
      ellipsis: true
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 80,
      render: (difficulty) => (
        <Tag color={difficultyColors[difficulty]}>
          {difficultyTexts[difficulty]}
        </Tag>
      )
    },
    {
      title: '掌握状态',
      dataIndex: 'mastered',
      key: 'mastered',
      width: 80,
      render: (mastered) => (
        <Tag color={mastered ? 'green' : 'default'}>
          {mastered ? '已掌握' : '未掌握'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditCard(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这张卡片吗？"
            onConfirm={() => handleDeleteCard(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // 表格行选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys
  };

  // 处理返回
  const handleBack = () => {
    navigate('/decks');
  };

  // 处理学习卡片组
  const handleStudy = () => {
    navigate(`/decks/${id}/study`);
  };

  // 处理编辑卡片组
  const handleEditDeck = () => {
    navigate(`/decks/${id}/edit`);
  };

  // 处理添加卡片
  const handleAddCard = () => {
    navigate(`/decks/${id}/cards/new`);
  };

  // 处理编辑卡片
  const handleEditCard = (card) => {
    navigate(`/decks/${id}/cards/${card.id}/edit`);
  };

  // 处理删除卡片
  const handleDeleteCard = (cardId) => {
    setCards(cards.filter(card => card.id !== cardId));
    message.success('卡片删除成功');
  };

  // 处理批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要删除的卡片');
      return;
    }
    Modal.confirm({
      title: '批量删除确认',
      content: `确定要删除选中的 ${selectedRowKeys.length} 张卡片吗？`,
      okText: '确定删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        setCards(cards.filter(card => !selectedRowKeys.includes(card.id)));
        setSelectedRowKeys([]);
        message.success('批量删除成功');
      }
    });
  };

  // 处理导出
  const handleExport = () => {
    const doc = new jsPDF();
    let yPosition = 20;
    const lineHeight = 10;
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setFontSize(16);
    doc.text(deck.name, 20, yPosition);
    yPosition += lineHeight * 2;

    cards.forEach((card, index) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`${index + 1}. ${card.front.text}`, 20, yPosition);
      yPosition += lineHeight;

      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      const backLines = doc.splitTextToSize(card.back.text, 170);
      doc.text(backLines, 25, yPosition);
      yPosition += backLines.length * lineHeight * 0.8 + 5;
    });

    doc.save(`${deck.name}.pdf`);
    message.success('导出成功');
  };

  // 处理发布到社区
  const handlePublish = () => {
    setPublishModalVisible(true);
  };

  // 处理确认发布
  const handlePublishConfirm = () => {
    message.success('卡片组已发布到社区');
    setPublishModalVisible(false);
  };

  // 处理分页变化
  const handlePageChange = (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <div>
      {/* 返回按钮和标题 */}
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack} style={{ marginBottom: 16 }}>
          返回卡片组列表
        </Button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Title level={2} style={{ margin: '0 0 8px 0' }}>{deck.name}</Title>
            <Text type="secondary">{deck.description}</Text>
            <div style={{ marginTop: 12 }}>
              {deck.tags.map((tag, index) => (
                <Tag key={index}>{tag}</Tag>
              ))}
            </div>
          </div>
          <Space>
            <Button icon={<EditOutlined />} onClick={handleEditDeck}>
              编辑卡片组
            </Button>
            <Button type="primary" icon={<BookOutlined />} onClick={handleStudy}>
              开始学习
            </Button>
            <Button
              icon={<ShareAltOutlined />}
              onClick={handlePublish}
              disabled={deck.isPublished}
            >
              {deck.isPublished ? '已发布' : '发布到社区'}
            </Button>
          </Space>
        </div>
      </div>

      {/* 封面和进度 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={16}>
          <Card cover={<img alt={deck.name} src={deck.cover} style={{ height: 200, objectFit: 'cover' }} />}>
            <Row gutter={16}>
              <Col span={8}>
                <Text type="secondary">分类</Text>
                <div>
                  <Tag color="blue">{deck.category}</Tag>
                </div>
              </Col>
              <Col span={8}>
                <Text type="secondary">卡片数量</Text>
                <div style={{ fontSize: 18, fontWeight: 'bold' }}>
                  {deck.cardCount} 张
                </div>
              </Col>
              <Col span={8}>
                <Text type="secondary">学习进度</Text>
                <div style={{ fontSize: 18, fontWeight: 'bold' }}>
                  {deck.progress}%
                </div>
              </Col>
            </Row>
            <Divider style={{ margin: '16px 0' }} />
            <Row gutter={16}>
              <Col span={12}>
                <Text type="secondary">创建时间</Text>
                <div>{deck.createdAt}</div>
              </Col>
              <Col span={12}>
                <Text type="secondary">上次学习</Text>
                <div>{deck.lastStudyAt}</div>
              </Col>
            </Row>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <Title level={4} style={{ marginBottom: 16 }}>学习进度</Title>
              <Progress
                type="dashboard"
                percent={deck.progress}
                size={200}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068'
                }}
              />
              <div style={{ marginTop: 16 }}>
                <Text type="secondary">已学习 {Math.floor(deck.cardCount * deck.progress / 100)} 张</Text>
                <br />
                <Text type="secondary">还剩 {deck.cardCount - Math.floor(deck.cardCount * deck.progress / 100)} 张待学习</Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 卡片列表 */}
      <Card
        title="卡片列表"
        extra={
          <Space>
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={handleBatchDelete}
              disabled={selectedRowKeys.length === 0}
            >
              批量删除
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExport}>
              导出
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCard}>
              添加卡片
            </Button>
          </Space>
        }
      >
        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={cards}
          rowKey="id"
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: cards.length,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 张卡片`,
            onChange: handlePageChange
          }}
          expandable={{
            expandedRowRender: (record) => <CardItem card={record} />
          }}
        />
      </Card>

      {/* 发布确认弹窗 */}
      <Modal
        title="发布到社区"
        open={publishModalVisible}
        onOk={handlePublishConfirm}
        onCancel={() => setPublishModalVisible(false)}
        okText="确认发布"
        cancelText="取消"
      >
        <p>确定要将 "{deck.name}" 发布到社区吗？</p>
        <p style={{ color: '#888' }}>发布后其他用户可以查看和学习您的卡片组</p>
      </Modal>
    </div>
  );
}

export default DeckDetailPage;
