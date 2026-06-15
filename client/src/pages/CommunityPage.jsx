// 社区首页组件
// 展示热门卡片组、最新发布、搜索和分类筛选功能

import React, { useState } from 'react';
import {
  Typography,
  Input,
  Select,
  Row,
  Col,
  Tabs,
  Space,
  Button,
  Empty,
  Tag
} from 'antd';
import {
  SearchOutlined,
  FireOutlined,
  ClockCircleOutlined,
  FilterOutlined
} from '@ant-design/icons';
import DeckCard from '../components/Community/DeckCard.jsx';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

// 模拟热门卡片组数据
const mockHotDecks = [
  {
    id: 1,
    name: '英语四级核心词汇',
    author: '词汇大师',
    authorAvatar: '',
    description: '包含英语四级考试必备的500个核心词汇，配有例句和记忆技巧。',
    category: '语言学习',
    rating: 4.8,
    downloadCount: 12580,
    favoriteCount: 3420,
    cardCount: 500,
    coverColor: '#667eea',
    coverColor2: '#764ba2',
    coverIcon: '📖',
    isFavorited: false
  },
  {
    id: 2,
    name: 'JavaScript 高级编程',
    author: '前端老司机',
    authorAvatar: '',
    description: '深入理解JavaScript核心概念，包括闭包、原型链、异步编程等高级主题。',
    category: '编程开发',
    rating: 4.9,
    downloadCount: 9870,
    favoriteCount: 2890,
    cardCount: 200,
    coverColor: '#f093fb',
    coverColor2: '#f5576c',
    coverIcon: '💻',
    isFavorited: true
  },
  {
    id: 3,
    name: '考研政治知识点',
    author: '考研学霸',
    authorAvatar: '',
    description: '考研政治全部知识点汇总，涵盖马原、毛中特、史纲、思修四大模块。',
    category: '考试备考',
    rating: 4.7,
    downloadCount: 8650,
    favoriteCount: 2340,
    cardCount: 350,
    coverColor: '#4facfe',
    coverColor2: '#00f2fe',
    coverIcon: '📚',
    isFavorited: false
  },
  {
    id: 4,
    name: 'Python 数据分析',
    author: '数据科学家',
    authorAvatar: '',
    description: 'Python数据分析必备技能，包括numpy、pandas、matplotlib等库的使用。',
    category: '职业技能',
    rating: 4.6,
    downloadCount: 7230,
    favoriteCount: 1980,
    cardCount: 180,
    coverColor: '#43e97b',
    coverColor2: '#38f9d7',
    coverIcon: '🐍',
    isFavorited: false
  },
  {
    id: 5,
    name: '日语N2核心语法',
    author: '日语达人',
    authorAvatar: '',
    description: '日语能力考N2级别核心语法点180个，配有例句和辨析。',
    category: '语言学习',
    rating: 4.8,
    downloadCount: 6540,
    favoriteCount: 1760,
    cardCount: 180,
    coverColor: '#fa709a',
    coverColor2: '#fee140',
    coverIcon: '🇯🇵',
    isFavorited: false
  },
  {
    id: 6,
    name: '数据结构与算法',
    author: '算法工程师',
    authorAvatar: '',
    description: '常见数据结构和算法原理与实现，适合面试和提升编程能力。',
    category: '编程开发',
    rating: 4.9,
    downloadCount: 5890,
    favoriteCount: 1650,
    cardCount: 150,
    coverColor: '#a8edea',
    coverColor2: '#fed6e3',
    coverIcon: '🧮',
    isFavorited: true
  }
];

// 模拟最新发布卡片组数据
const mockLatestDecks = [
  {
    id: 7,
    name: 'React 面试宝典',
    author: 'React专家',
    authorAvatar: '',
    description: 'React面试常见问题和答案，包括Hooks、性能优化、设计模式等。',
    category: '编程开发',
    rating: 4.7,
    downloadCount: 1230,
    favoriteCount: 456,
    cardCount: 180,
    coverColor: '#667eea',
    coverColor2: '#764ba2',
    coverIcon: '⚛️',
    isFavorited: false
  },
  {
    id: 8,
    name: '托福词汇速记',
    author: '托福110+',
    authorAvatar: '',
    description: '托福考试高频词汇300个，用词根词缀法帮助记忆。',
    category: '语言学习',
    rating: 4.5,
    downloadCount: 980,
    favoriteCount: 320,
    cardCount: 300,
    coverColor: '#f5576c',
    coverColor2: '#f093fb',
    coverIcon: '🎓',
    isFavorited: false
  },
  {
    id: 9,
    name: '吉他入门教程',
    author: '音乐爱好者',
    authorAvatar: '',
    description: '吉他零基础入门，包括和弦、节奏、简单曲目练习。',
    category: '兴趣爱好',
    rating: 4.8,
    downloadCount: 756,
    favoriteCount: 280,
    cardCount: 60,
    coverColor: '#faad14',
    coverColor2: '#ffc53d',
    coverIcon: '🎸',
    isFavorited: false
  },
  {
    id: 10,
    name: 'CPA会计考点',
    author: '注册会计师',
    authorAvatar: '',
    description: 'CPA考试会计科目核心考点，适合备考注册会计师。',
    category: '职业技能',
    rating: 4.6,
    downloadCount: 540,
    favoriteCount: 190,
    cardCount: 220,
    coverColor: '#52c41a',
    coverColor2: '#95de64',
    coverIcon: '📊',
    isFavorited: false
  },
  {
    id: 11,
    name: '摄影基础知识',
    author: '摄影师小王',
    authorAvatar: '',
    description: '摄影入门基础知识，包括光圈、快门、ISO、构图等。',
    category: '兴趣爱好',
    rating: 4.7,
    downloadCount: 420,
    favoriteCount: 150,
    cardCount: 80,
    coverColor: '#722ed1',
    coverColor2: '#9254de',
    coverIcon: '📷',
    isFavorited: false
  },
  {
    id: 12,
    name: '公务员考试常识',
    author: '公考达人',
    authorAvatar: '',
    description: '公务员考试常识判断部分高频考点汇总。',
    category: '考试备考',
    rating: 4.4,
    downloadCount: 380,
    favoriteCount: 120,
    cardCount: 200,
    coverColor: '#13c2c2',
    coverColor2: '#36cfc9',
    coverIcon: '🏛️',
    isFavorited: false
  }
];

// 分类列表
const categories = [
  { value: 'all', label: '全部分类' },
  { value: '语言学习', label: '语言学习' },
  { value: '编程开发', label: '编程开发' },
  { value: '考试备考', label: '考试备考' },
  { value: '职业技能', label: '职业技能' },
  { value: '兴趣爱好', label: '兴趣爱好' },
  { value: '其他', label: '其他' }
];

// 社区首页组件
function CommunityPage() {
  // 搜索关键词
  const [searchKeyword, setSearchKeyword] = useState('');
  // 选中的分类
  const [selectedCategory, setSelectedCategory] = useState('all');

  // 过滤卡片组
  const filterDecks = (decks) => {
    return decks.filter(deck => {
      const matchKeyword = searchKeyword
        ? deck.name.includes(searchKeyword) ||
          deck.author.includes(searchKeyword) ||
          deck.description.includes(searchKeyword)
        : true;
      const matchCategory = selectedCategory === 'all' || deck.category === selectedCategory;
      return matchKeyword && matchCategory;
    });
  };

  // 过滤后的热门和最新卡片组
  const filteredHotDecks = filterDecks(mockHotDecks);
  const filteredLatestDecks = filterDecks(mockLatestDecks);

  // 处理搜索
  const handleSearch = (value) => {
    setSearchKeyword(value);
  };

  // 处理下载
  const handleDownload = (deckId) => {
    console.log('下载卡片组:', deckId);
  };

  // 处理收藏
  const handleFavorite = (deckId, isFavorited) => {
    console.log('收藏状态变化:', deckId, isFavorited);
  };

  return (
    <div style={{ padding: '20px 0' }}>
      {/* 页面标题 */}
      <Title level={2} style={{ marginBottom: 24 }}>
        🏘️ 卡片社区
      </Title>

      {/* 搜索和筛选区域 */}
      <div style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={16}>
            <Search
              placeholder="搜索卡片组名称、作者或描述"
              allowClear
              enterButton={<Button type="primary" icon={<SearchOutlined />}>搜索</Button>}
              size="large"
              onSearch={handleSearch}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Select
              placeholder="选择分类"
              size="large"
              style={{ width: '100%' }}
              value={selectedCategory}
              onChange={setSelectedCategory}
              suffixIcon={<FilterOutlined />}
            >
              {categories.map(cat => (
                <Option key={cat.value} value={cat.value}>
                  {cat.label}
                </Option>
              ))}
            </Select>
          </Col>
        </Row>
      </div>

      {/* 分类快捷标签 */}
      <div style={{ marginBottom: 24 }}>
        <Space wrap>
          {categories.map(cat => (
            <Tag.CheckableTag
              key={cat.value}
              checked={selectedCategory === cat.value}
              onChange={() => setSelectedCategory(cat.value)}
              style={{ fontSize: 14, padding: '6px 16px' }}
            >
              {cat.label}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      {/* 热门和最新标签页 */}
      <Tabs
        defaultActiveKey="hot"
        size="large"
        items={[
          {
            key: 'hot',
            label: (
              <span>
                <FireOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
                热门推荐
              </span>
            ),
            children: (
              <div>
                {filteredHotDecks.length > 0 ? (
                  <Row gutter={[16, 16]}>
                    {filteredHotDecks.map(deck => (
                      <Col xs={24} sm={12} lg={8} xl={6} key={deck.id}>
                        <DeckCard
                          deck={deck}
                          onDownload={handleDownload}
                          onFavorite={handleFavorite}
                        />
                      </Col>
                    ))}
                  </Row>
                ) : (
                  <Empty description="暂无符合条件的卡片组" style={{ padding: '60px 0' }} />
                )}
              </div>
            )
          },
          {
            key: 'latest',
            label: (
              <span>
                <ClockCircleOutlined style={{ color: '#1890ff', marginRight: 8 }} />
                最新发布
              </span>
            ),
            children: (
              <div>
                {filteredLatestDecks.length > 0 ? (
                  <Row gutter={[16, 16]}>
                    {filteredLatestDecks.map(deck => (
                      <Col xs={24} sm={12} lg={8} xl={6} key={deck.id}>
                        <DeckCard
                          deck={deck}
                          onDownload={handleDownload}
                          onFavorite={handleFavorite}
                        />
                      </Col>
                    ))}
                  </Row>
                ) : (
                  <Empty description="暂无符合条件的卡片组" style={{ padding: '60px 0' }} />
                )}
              </div>
            )
          }
        ]}
      />
    </div>
  );
}

export default CommunityPage;
