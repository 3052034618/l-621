// 我的卡片组页面
// 展示用户的所有卡片组，支持搜索、筛选和管理操作

import React, { useState } from 'react';
import { Card, Button, Input, Select, Progress, Modal, message, Space, Typography, Row, Col, Tag, Popconfirm } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, BookOutlined, DeleteOutlined, ShareAltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;
const { Meta } = Card;

// 模拟卡片组数据
const mockDecks = [
  {
    id: 1,
    name: '英语四级核心词汇',
    description: '包含英语四级考试核心词汇，共500个高频单词',
    category: '语言学习',
    cardCount: 500,
    progress: 65,
    cover: 'https://picsum.photos/300/200?random=1',
    tags: ['英语', '四级', '词汇'],
    isPublished: false
  },
  {
    id: 2,
    name: 'JavaScript 面试题',
    description: '前端JavaScript面试常见问题及答案详解',
    category: '编程开发',
    cardCount: 120,
    progress: 40,
    cover: 'https://picsum.photos/300/200?random=2',
    tags: ['前端', 'JavaScript', '面试'],
    isPublished: true
  },
  {
    id: 3,
    name: '历史重要事件',
    description: '中国历史重要事件时间线和知识点总结',
    category: '历史',
    cardCount: 80,
    progress: 90,
    cover: 'https://picsum.photos/300/200?random=3',
    tags: ['历史', '中国史'],
    isPublished: false
  },
  {
    id: 4,
    name: '数学公式大全',
    description: '高等数学常用公式和定理',
    category: '数学',
    cardCount: 150,
    progress: 20,
    cover: 'https://picsum.photos/300/200?random=4',
    tags: ['数学', '高等数学'],
    isPublished: false
  }
];

// 分类选项
const categories = ['全部', '语言学习', '编程开发', '历史', '数学', '科学', '其他'];

// 我的卡片组页面组件
function DecksPage() {
  const navigate = useNavigate();
  const [decks, setDecks] = useState(mockDecks);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [publishModalVisible, setPublishModalVisible] = useState(false);
  const [currentDeck, setCurrentDeck] = useState(null);

  // 过滤卡片组
  const filteredDecks = decks.filter(deck => {
    const matchesSearch = deck.name.includes(searchText) || deck.description.includes(searchText);
    const matchesCategory = selectedCategory === '全部' || deck.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 处理搜索
  const handleSearch = (value) => {
    setSearchText(value);
  };

  // 处理分类筛选
  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
  };

  // 处理创建卡片组
  const handleCreateDeck = () => {
    navigate('/decks/new');
  };

  // 处理编辑卡片组
  const handleEditDeck = (deck) => {
    navigate(`/decks/${deck.id}/edit');
  };

  // 处理学习卡片组
  const handleStudyDeck = (deck) => {
    navigate(`/decks/${deck.id}/study');
  };

  // 处理删除卡片组
  const handleDeleteDeck = (deckId) => {
    setDecks(decks.filter(deck => deck.id !== deckId));
    message.success('卡片组删除成功');
  };

  // 处理发布到社区
  const handlePublishClick = (deck) => {
    setCurrentDeck(deck);
    setPublishModalVisible(true);
  };

  // 处理确认发布
  const handlePublishConfirm = () => {
    if (currentDeck) {
      setDecks(decks.map(deck =>
        deck.id === currentDeck.id ? { ...deck, isPublished: true } : deck
      ));
      message.success('卡片组已发布到社区');
      setPublishModalVisible(false);
      setCurrentDeck(null);
    }
  };

  // 处理卡片点击
  const handleCardClick = (deck) => {
    navigate(`/decks/${deck.id}`);
  };

  return (
    <div>
      {/* 页面标题 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0 }}>我的卡片组</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateDeck}>
          创建卡片组
        </Button>
      </div>

      {/* 搜索和筛选 */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
          <Search
            placeholder="搜索卡片组名称或描述"
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={handleSearch}
            onChange={(e) => setSearchText(e.target.value)}
          />
          </Col>
          <Col xs={24} sm={12} md={8}>
          <Select
            placeholder="选择分类"
            allowClear
            style={{ width: '100%' }}
            size="large"
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            {categories.map(category => (
              <Option key={category} value={category}>
                {category}
              </Option>
            ))}
          </Select>
          </Col>
        </Row>
        </Card>

      {/* 卡片组列表 */}
      <Row gutter={[16, 16]}>
        {filteredDecks.map(deck => (
          <Col xs={24} sm={12} lg={8} xl={6} key={deck.id}>
            <Card
              hoverable
              cover={<img alt={deck.name} src={deck.cover} style={{ height: 160, objectFit: 'cover' }}
              onClick={() => handleCardClick(deck)}
              actions={[
                <Button type="link" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); handleEditDeck(deck); }}>编辑</Button>,
                <Button type="link" icon={<BookOutlined />} onClick={(e) => { e.stopPropagation(); handleStudyDeck(deck); }}>学习</Button>,
                <Popconfirm
                  title="确定要删除这个卡片组吗？"
                  onConfirm={(e) => { e.stopPropagation(); handleDeleteDeck(deck.id); }}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="link" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()}>删除</Button>
                </Popconfirm>,
                <Button
                  type="link"
                  icon={<ShareAltOutlined />}
                  onClick={(e) => { e.stopPropagation(); handlePublishClick(deck); }}
                  disabled={deck.isPublished}
                >
                  {deck.isPublished ? '已发布' : '发布'}
                </Button>
              ]}
            >
              <Meta
                title={
                  <div>
                    <span style={{ marginRight: 8 }}>{deck.name}</span>
                    {deck.isPublished && <Tag color="green">已发布</Tag>}
                  </div>
                }
                description={
                  <div>
                    <p style={{ marginBottom: 8, color: '#666' }}>
                      {deck.description}
                    </p>
                    <div style={{ marginBottom: 8 }}>
                      {deck.tags.map((tag, index) => (
                        <Tag key={index} style={{ marginBottom: 4 }}>
                          {tag}
                        </Tag>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#888' }}>
                        共 {deck.cardCount} 张卡片
                      </span>
                      <Progress type="circle" size="small" percent={deck.progress} />
                    </div>
                  </div>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 空状态 */}
      {filteredDecks.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Typography.Text type="secondary">暂无卡片组，点击上方按钮创建第一个卡片组吧！</Typography.Text>
        </div>
      )}

      {/* 发布确认弹窗 */}
      <Modal
        title="发布到社区"
        open={publishModalVisible}
        onOk={handlePublishConfirm}
        onCancel={() => setPublishModalVisible(false)}
        okText="确认发布"
        cancelText="取消"
      >
        <p>确定要将 "{currentDeck?.name}" 发布到社区吗？</p>
        <p style={{ color: '#888' }}>发布后其他用户可以查看和学习您的卡片组</p>
      </Modal>
    </div>
  );
}

export default DecksPage;
