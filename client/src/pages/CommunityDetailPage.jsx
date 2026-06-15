// 社区卡片组详情页面组件
// 展示卡片组详情、评分评论、下载收藏功能

import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Typography,
  Card,
  Button,
  Rate,
  Avatar,
  Row,
  Col,
  Statistic,
  Tag,
  Space,
  Divider,
  List,
  Input,
  Comment,
  Tabs,
  message,
  Modal
} from 'antd';
import {
  ArrowLeftOutlined,
  DownloadOutlined,
  StarOutlined,
  StarFilled,
  UserOutlined,
  LikeOutlined,
  DislikeOutlined,
  EyeOutlined,
  SendOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

// 模拟卡片组详情数据
const mockDeckDetail = {
  id: 1,
  name: '英语四级核心词汇',
  author: '词汇大师',
  authorAvatar: '',
  description: '包含英语四级考试必备的500个核心词汇，配有例句和记忆技巧。帮助考生在短时间内高效掌握四级核心词汇，提升阅读和听力理解能力。',
  category: '语言学习',
  rating: 4.8,
  ratingCount: 1256,
  downloadCount: 12580,
  favoriteCount: 3420,
  cardCount: 500,
  viewCount: 25680,
  createdAt: '2024-01-15',
  updatedAt: '2024-06-10',
  coverColor: '#667eea',
  coverColor2: '#764ba2',
  coverIcon: '📖',
  isFavorited: false,
  isDownloaded: false,
  tags: ['英语', '四级', '词汇', '考试'],
  // 预览卡片
  previewCards: [
    { id: 1, front: 'abandon', back: 'v. 放弃，抛弃；遗弃，放弃' },
    { id: 2, front: 'ability', back: 'n. 能力，才能；本领，才智' },
    { id: 3, front: 'abroad', back: 'adv. 在国外，到国外；广为流传' },
    { id: 4, front: 'absolute', back: 'adj. 绝对的，完全的；确实的，肯定的' },
    { id: 5, front: 'absorb', back: 'v. 吸收，吸取；使全神贯注，吸引...的注意' }
  ]
};

// 模拟评论数据
const mockComments = [
  {
    id: 1,
    author: '小明同学',
    avatar: '',
    content: '这个卡片组太棒了！用了一个月，四级词汇基本都掌握了，强烈推荐给备考的同学们。',
    rating: 5,
    likes: 128,
    dislikes: 3,
    createdAt: '2024-06-01 14:30',
    isLiked: false,
    isDisliked: false
  },
  {
    id: 2,
    author: '英语小白',
    avatar: '',
    content: '词汇选得很好，都是考试高频词。要是能配上发音就更完美了！',
    rating: 4,
    likes: 56,
    dislikes: 2,
    createdAt: '2024-05-28 09:15',
    isLiked: true,
    isDisliked: false
  },
  {
    id: 3,
    author: '考研党',
    avatar: '',
    content: '作为考研复习的基础词汇也很够用，下载下来每天复习效果很好。',
    rating: 5,
    likes: 89,
    dislikes: 1,
    createdAt: '2024-05-20 16:45',
    isLiked: false,
    isDisliked: false
  }
];

// 社区卡片组详情页面组件
function CommunityDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  // 卡片组详情
  const [deck, setDeck] = useState(mockDeckDetail);
  // 评论列表
  const [comments, setComments] = useState(mockComments);
  // 用户评分
  const [userRating, setUserRating] = useState(0);
  // 评论内容
  const [commentContent, setCommentContent] = useState('');
  // 是否已收藏
  const [isFavorited, setIsFavorited] = useState(deck.isFavorited);
  // 是否已下载
  const [isDownloaded, setIsDownloaded] = useState(deck.isDownloaded);
  // 收藏数
  const [favoriteCount, setFavoriteCount] = useState(deck.favoriteCount);
  // 预览卡片索引
  const [previewIndex, setPreviewIndex] = useState(0);
  // 是否显示预览答案
  const [showPreviewAnswer, setShowPreviewAnswer] = useState(false);
  // 评分弹窗
  const [ratingModalVisible, setRatingModalVisible] = useState(false);

  // 返回社区首页
  const handleBack = () => {
    navigate('/community');
  };

  // 处理下载
  const handleDownload = () => {
    if (isDownloaded) {
      message.info('您已经下载过该卡片组');
      return;
    }
    setIsDownloaded(true);
    message.success('下载成功！卡片组已添加到您的学习列表');
  };

  // 处理收藏
  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    setFavoriteCount(prev => isFavorited ? prev - 1 : prev + 1);
    message.success(isFavorited ? '已取消收藏' : '收藏成功');
  };

  // 打开评分弹窗
  const handleOpenRating = () => {
    setRatingModalVisible(true);
  };

  // 提交评分
  const handleSubmitRating = () => {
    if (userRating === 0) {
      message.warning('请先选择评分');
      return;
    }
    message.success(`感谢您的评分：${userRating} 星`);
    setRatingModalVisible(false);
  };

  // 提交评论
  const handleSubmitComment = () => {
    if (!commentContent.trim()) {
      message.warning('请输入评论内容');
      return;
    }
    const newComment = {
      id: comments.length + 1,
      author: '当前用户',
      avatar: '',
      content: commentContent,
      rating: userRating || 5,
      likes: 0,
      dislikes: 0,
      createdAt: new Date().toLocaleString('zh-CN'),
      isLiked: false,
      isDisliked: false
    };
    setComments([newComment, ...comments]);
    setCommentContent('');
    message.success('评论发表成功');
  };

  // 处理点赞
  const handleLike = (commentId) => {
    setComments(comments.map(c => {
      if (c.id === commentId) {
        if (c.isLiked) {
          return { ...c, isLiked: false, likes: c.likes - 1 };
        } else {
          return { ...c, isLiked: true, isDisliked: false, likes: c.likes + 1, dislikes: c.isDisliked ? c.dislikes - 1 : c.dislikes };
        }
      }
      return c;
    }));
  };

  // 处理点踩
  const handleDislike = (commentId) => {
    setComments(comments.map(c => {
      if (c.id === commentId) {
        if (c.isDisliked) {
          return { ...c, isDisliked: false, dislikes: c.dislikes - 1 };
        } else {
          return { ...c, isDisliked: true, isLiked: false, dislikes: c.dislikes + 1, likes: c.isLiked ? c.likes - 1 : c.likes };
        }
      }
      return c;
    }));
  };

  // 上一张预览卡片
  const handlePrevPreview = () => {
    setPreviewIndex(prev => (prev === 0 ? deck.previewCards.length - 1 : prev - 1));
    setShowPreviewAnswer(false);
  };

  // 下一张预览卡片
  const handleNextPreview = () => {
    setPreviewIndex(prev => (prev === deck.previewCards.length - 1 ? 0 : prev + 1));
    setShowPreviewAnswer(false);
  };

  // 显示预览答案
  const handleShowPreviewAnswer = () => {
    setShowPreviewAnswer(true);
  };

  // 获取分类标签颜色
  const getCategoryColor = (category) => {
    const colorMap = {
      '语言学习': 'blue',
      '编程开发': 'geekblue',
      '考试备考': 'purple',
      '职业技能': 'cyan',
      '兴趣爱好': 'green',
      '其他': 'default'
    };
    return colorMap[category] || 'default';
  };

  const currentPreviewCard = deck.previewCards[previewIndex];

  return (
    <div style={{ padding: '20px 0', maxWidth: 1000, margin: '0 auto' }}>
      {/* 返回按钮 */}
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={handleBack}
        style={{ marginBottom: 24 }}
      >
        返回社区
      </Button>

      <Row gutter={[24, 24]}>
        {/* 左侧：卡片组信息 */}
        <Col xs={24} lg={16}>
          {/* 封面和基本信息 */}
          <Card style={{ marginBottom: 24 }}>
            {/* 封面 */}
            <div
              style={{
                height: 200,
                background: `linear-gradient(135deg, ${deck.coverColor} 0%, ${deck.coverColor2} 100%)`,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: 80,
                marginBottom: 24
              }}
            >
              {deck.coverIcon}
            </div>

            {/* 分类和标签 */}
            <div style={{ marginBottom: 16 }}>
              <Space wrap>
                <Tag color={getCategoryColor(deck.category)}>
                  {deck.category}
                </Tag>
                {deck.tags.map(tag => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </Space>
            </div>

            {/* 标题 */}
            <Title level={2} style={{ marginBottom: 16 }}>
              {deck.name}
            </Title>

            {/* 作者和评分 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  size="large"
                  src={deck.authorAvatar}
                  icon={<UserOutlined />}
                  style={{ marginRight: 12 }}
                />
                <div>
                  <div style={{ fontWeight: 'bold' }}>{deck.author}</div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    更新于 {deck.updatedAt}
                  </Text>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Rate
                  disabled
                  value={deck.rating}
                  allowHalf
                  style={{ marginRight: 8 }}
                />
                <Text strong>{deck.rating}</Text>
                <Text type="secondary" style={{ marginLeft: 4 }}>
                  ({deck.ratingCount} 人评价)
                </Text>
              </div>
            </div>

            {/* 描述 */}
            <Paragraph style={{ fontSize: 15, lineHeight: 1.8 }}>
              {deck.description}
            </Paragraph>

            {/* 操作按钮 */}
            <Space style={{ width: '100%', marginTop: 16 }}>
              <Button
                type="primary"
                size="large"
                icon={<DownloadOutlined />}
                onClick={handleDownload}
                style={{ height: 48, minWidth: 160 }}
              >
                {isDownloaded ? '已下载' : '下载卡片组'}
              </Button>
              <Button
                size="large"
                icon={isFavorited ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
                onClick={handleFavorite}
                style={{ height: 48, minWidth: 120 }}
              >
                {isFavorited ? '已收藏' : '收藏'} ({favoriteCount})
              </Button>
              <Button
                size="large"
                onClick={handleOpenRating}
                style={{ height: 48 }}
              >
                评分
              </Button>
            </Space>
          </Card>

          {/* 卡片预览 */}
          <Card title="卡片预览" style={{ marginBottom: 24 }}>
            <div
              style={{
                height: 250,
                background: showPreviewAnswer ? '#f6ffed' : '#fafafa',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 40,
                marginBottom: 16,
                position: 'relative',
                border: '2px dashed #d9d9d9'
              }}
            >
              <div style={{ textAlign: 'center', maxWidth: '100%' }}>
                <Tag color={showPreviewAnswer ? 'green' : 'blue'} style={{ marginBottom: 16 }}>
                  {showPreviewAnswer ? '答案' : '问题'}
                </Tag>
                <Title level={4} style={{ marginBottom: 16 }}>
                  {currentPreviewCard?.front}
                </Title>
                {showPreviewAnswer && (
                  <Paragraph style={{ fontSize: 16, color: '#52c41a' }}>
                    {currentPreviewCard?.back}
                  </Paragraph>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Button onClick={handlePrevPreview}>上一张</Button>
              <Space>
                <Text type="secondary">
                  {previewIndex + 1} / {deck.previewCards.length}
                </Text>
                {!showPreviewAnswer && (
                  <Button type="primary" onClick={handleShowPreviewAnswer}>
                    <EyeOutlined /> 显示答案
                  </Button>
                )}
              </Space>
              <Button onClick={handleNextPreview}>下一张</Button>
            </div>
          </Card>

          {/* 评论区 */}
          <Card
            title={
              <span>
                用户评价 ({comments.length})
              </span>
            }
            extra={
              <Button type="link" onClick={handleOpenRating}>
                我要评分
              </Button>
            }
          >
            {/* 发表评论 */}
            <Card size="small" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 12 }}>
                <Avatar icon={<UserOutlined />} style={{ marginRight: 12 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ marginBottom: 8 }}>
                    <Text type="secondary">评分：</Text>
                    <Rate value={userRating} onChange={setUserRating} />
                  </div>
                  <TextArea
                    rows={3}
                    placeholder="分享你的使用体验..."
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    style={{ marginBottom: 8 }}
                  />
                  <Button
                    type="primary"
                    icon={<SendOutlined />}
                    onClick={handleSubmitComment}
                  >
                    发表评论
                  </Button>
                </div>
              </div>
            </Card>

            {/* 评论列表 */}
            <List
              dataSource={comments}
              renderItem={(comment) => (
                <Comment
                  key={comment.id}
                  author={comment.author}
                  avatar={
                    <Avatar
                      src={comment.avatar}
                      icon={<UserOutlined />}
                    />
                  }
                  content={
                    <div>
                      <Rate disabled value={comment.rating} style={{ fontSize: 14, marginBottom: 8 }} />
                      <Paragraph style={{ marginBottom: 8 }}>
                        {comment.content}
                      </Paragraph>
                    </div>
                  }
                  datetime={comment.createdAt}
                  actions={[
                    <span key="like">
                      <Button
                        type="text"
                        icon={<LikeOutlined />}
                        onClick={() => handleLike(comment.id)}
                        style={{ color: comment.isLiked ? '#1890ff' : undefined }}
                      >
                        {comment.likes}
                      </Button>
                    </span>,
                    <span key="dislike">
                      <Button
                        type="text"
                        icon={<DislikeOutlined />}
                        onClick={() => handleDislike(comment.id)}
                        style={{ color: comment.isDisliked ? '#ff4d4f' : undefined }}
                      >
                        {comment.dislikes}
                      </Button>
                    </span>
                  ]}
                />
              )}
            />
          </Card>
        </Col>

        {/* 右侧：统计信息 */}
        <Col xs={24} lg={8}>
          <Card>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="卡片数量"
                  value={deck.cardCount}
                  suffix="张"
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="下载次数"
                  value={deck.downloadCount}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="浏览次数"
                  value={deck.viewCount}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="收藏数"
                  value={favoriteCount}
                />
              </Col>
            </Row>

            <Divider />

            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                综合评分
              </Text>
              <div style={{ marginBottom: 8 }}>
                <Rate
                  disabled
                  value={deck.rating}
                  allowHalf
                  style={{ fontSize: 24 }}
                />
              </div>
              <Title level={3} style={{ margin: 0 }}>
                {deck.rating}
              </Title>
              <Text type="secondary">
                {deck.ratingCount} 人评价
              </Text>
            </div>

            <Divider />

            <div>
              <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                评分分布
              </Text>
              {[5, 4, 3, 2, 1].map(star => (
                <div key={star} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ width: 30 }}>{star} 星</Text>
                  <div
                    style={{
                      flex: 1,
                      height: 8,
                      background: '#f0f0f0',
                      borderRadius: 4,
                      margin: '0 8px',
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${star === 5 ? 65 : star === 4 ? 25 : star === 3 ? 7 : star === 2 ? 2 : 1}%`,
                        background: '#faad14',
                        borderRadius: 4
                      }}
                    />
                  </div>
                  <Text type="secondary" style={{ width: 40, textAlign: 'right' }}>
                    {star === 5 ? '65%' : star === 4 ? '25%' : star === 3 ? '7%' : star === 2 ? '2%' : '1%'}
                  </Text>
                </div>
              ))}
            </div>
          </Card>

          <Card title="温馨提示" style={{ marginTop: 24 }}>
            <Paragraph style={{ fontSize: 13, marginBottom: 8 }}>
              💡 下载后可在"我的卡片组"中查看和学习
            </Paragraph>
            <Paragraph style={{ fontSize: 13, marginBottom: 8 }}>
              📝 遇到错误或问题可以在评论区反馈给作者
            </Paragraph>
            <Paragraph style={{ fontSize: 13, margin: 0 }}>
              ⭐ 好用的话记得给作者评分和收藏哦！
            </Paragraph>
          </Card>
        </Col>
      </Row>

      {/* 评分弹窗 */}
      <Modal
        title="评分"
        open={ratingModalVisible}
        onOk={handleSubmitRating}
        onCancel={() => setRatingModalVisible(false)}
        okText="提交评分"
        cancelText="取消"
      >
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            请为这个卡片组评分
          </Text>
          <Rate
            value={userRating}
            onChange={setUserRating}
            style={{ fontSize: 32 }}
          />
          <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
            {userRating > 0 ? `您选择了 ${userRating} 星` : '点击星星进行评分'}
          </Text>
        </div>
      </Modal>
    </div>
  );
}

export default CommunityDetailPage;
