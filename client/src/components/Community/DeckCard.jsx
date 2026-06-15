// 社区卡片组卡片组件
// 展示卡片组的封面、名称、作者、描述、评分、下载数等信息

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Tag,
  Button,
  Rate,
  Avatar,
  Space,
  Typography,
  Tooltip,
  message
} from 'antd';
import {
  DownloadOutlined,
  StarOutlined,
  StarFilled,
  UserOutlined,
  EyeOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;
const { Meta } = Card;

// 社区卡片组卡片组件
function DeckCard({ deck, onDownload, onFavorite }) {
  const navigate = useNavigate();
  
  // 是否已收藏
  const [isFavorited, setIsFavorited] = useState(deck?.isFavorited || false);
  // 收藏数量
  const [favoriteCount, setFavoriteCount] = useState(deck?.favoriteCount || 0);

  // 点击卡片跳转到详情页
  const handleCardClick = () => {
    navigate(`/community/${deck.id}`);
  };

  // 处理收藏
  const handleFavorite = (e) => {
    e.stopPropagation();
    setIsFavorited(!isFavorited);
    setFavoriteCount(prev => isFavorited ? prev - 1 : prev + 1);
    message.success(isFavorited ? '已取消收藏' : '收藏成功');
    if (onFavorite) {
      onFavorite(deck.id, !isFavorited);
    }
  };

  // 处理下载
  const handleDownload = (e) => {
    e.stopPropagation();
    message.success('开始下载卡片组');
    if (onDownload) {
      onDownload(deck.id);
    }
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

  return (
    <Card
      hoverable
      style={{ width: '100%', marginBottom: 16 }}
      onClick={handleCardClick}
      cover={
        <div
          style={{
            height: 160,
            background: `linear-gradient(135deg, ${deck?.coverColor || '#667eea'} 0%, ${deck?.coverColor2 || '#764ba2'} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 48
          }}
        >
          {deck?.coverIcon || '📚'}
        </div>
      }
      actions={[
        <Tooltip title={isFavorited ? '取消收藏' : '收藏'} key="favorite">
          <Button
            type="text"
            icon={isFavorited ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
            onClick={handleFavorite}
          >
            {favoriteCount}
          </Button>
        </Tooltip>,
        <Tooltip title="下载" key="download">
          <Button
            type="text"
            icon={<DownloadOutlined />}
            onClick={handleDownload}
          >
            {deck?.downloadCount || 0}
          </Button>
        </Tooltip>,
        <Tooltip title="查看详情" key="view">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={handleCardClick}
          >
            详情
          </Button>
        </Tooltip>
      ]}
    >
      {/* 分类标签 */}
      <Tag color={getCategoryColor(deck?.category)} style={{ marginBottom: 12 }}>
        {deck?.category || '其他'}
      </Tag>

      {/* 卡片组名称 */}
      <Title level={5} style={{ margin: '0 0 8px 0' }} ellipsis={{ rows: 1 }}>
        {deck?.name || '未命名卡片组'}
      </Title>

      {/* 作者信息 */}
      <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center' }}>
        <Avatar
          size="small"
          src={deck?.authorAvatar}
          icon={<UserOutlined />}
          style={{ marginRight: 8 }}
        />
        <Text type="secondary" style={{ fontSize: 13 }}>
          {deck?.author || '匿名用户'}
        </Text>
      </div>

      {/* 描述 */}
      <Paragraph
        type="secondary"
        ellipsis={{ rows: 2 }}
        style={{ marginBottom: 12, fontSize: 13, minHeight: 36 }}
      >
        {deck?.description || '暂无描述'}
      </Paragraph>

      {/* 评分和统计 */}
      <Space direction="vertical" style={{ width: '100%' }} size={4}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Space>
            <Rate
              disabled
              value={deck?.rating || 0}
              allowHalf
              style={{ fontSize: 14 }}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {deck?.rating || 0}
            </Text>
          </Space>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {deck?.cardCount || 0} 张卡片
          </Text>
        </div>
      </Space>
    </Card>
  );
}

export default DeckCard;
