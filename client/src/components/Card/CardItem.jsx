// 卡片展示组件
// 支持翻转动画，显示正面和背面内容，包含编辑和删除按钮

import React, { useState, useRef } from 'react';
import { Card, Button, Space, message, Popconfirm, Tag, Typography } from 'antd';
import { EditOutlined, DeleteOutlined, SoundOutlined, BulbOutlined } from '@ant-design/icons';

const { Text } = Typography;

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

// 卡片展示组件
function CardItem({ card, onEdit, onDelete, showActions = true }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const audioRef = useRef(null);

  // 处理卡片翻转
  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  // 处理编辑
  const handleEdit = () => {
    if (onEdit) {
      onEdit(card);
    }
  };

  // 处理删除
  const handleDelete = () => {
    if (onDelete) {
      onDelete(card.id);
    }
  };

  // 处理音频播放
  const handlePlayAudio = (audioUrl, e) => {
    e.stopPropagation();
    if (!audioUrl) {
      message.info('暂无音频');
      return;
    }
    if (audioRef.current) {
      audioRef.current.src = audioUrl;
      audioRef.current.play().catch(() => {
        message.error('音频播放失败');
      });
    }
  };

  // 渲染内容区域
  const renderContent = (side) => {
    const content = card[side];
    return (
      <div style={{ textAlign: 'center' }}>
        {/* 文本内容 */}
        {content.text && (
          <div style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>
            {content.text}
          </div>
        )}

        {/* 图片内容 */}
        {content.image && (
          <div style={{ marginBottom: 16 }}>
            <img
              src={content.image}
              alt={`${side} image`}
              style={{
                maxWidth: '100%',
                maxHeight: 200,
                borderRadius: 8,
                objectFit: 'contain'
              }}
            />
          </div>
        )}

        {/* 音频播放按钮 */}
        {content.audio && (
          <Button
            icon={<SoundOutlined />}
            onClick={(e) => handlePlayAudio(content.audio, e)}
            style={{ marginBottom: 8 }}
          >
            播放音频
          </Button>
        )}

        {/* 提示信息（仅背面显示） */}
        {side === 'back' && card.hint && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: '#e6f7ff', borderRadius: 8 }}>
            <Text type="secondary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BulbOutlined /> 提示：{card.hint}
            </Text>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* 音频元素 */}
      <audio ref={audioRef} style={{ display: 'none' }} />

      {/* 翻转卡片容器 */}
      <div
        style={{
          perspective: '1000px',
          marginBottom: showActions ? 16 : 0
        }}
      >
        <div
          onClick={handleFlip}
          style={{
            position: 'relative',
            width: '100%',
            height: 280,
            cursor: 'pointer',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.6s',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
          }}
        >
          {/* 卡片正面 */}
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backfaceVisibility: 'hidden',
              borderRadius: 12,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
            }}
          >
            {renderContent('front')}
            <div style={{ position: 'absolute', bottom: 16, fontSize: 12, opacity: 0.8 }}>
              点击翻转查看答案
            </div>
          </div>

          {/* 卡片背面 */}
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backfaceVisibility: 'hidden',
              borderRadius: 12,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
              color: 'white',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
              transform: 'rotateY(180deg)'
            }}
          >
            {renderContent('back')}
            <div style={{ position: 'absolute', bottom: 16, fontSize: 12, opacity: 0.8 }}>
              点击翻转返回
            </div>
          </div>
        </div>
      </div>

      {/* 操作按钮和标签 */}
      {showActions && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Tag color={difficultyColors[card.difficulty]}>
            {difficultyTexts[card.difficulty]}
          </Tag>
          <Space>
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={(e) => { e.stopPropagation(); handleEdit(); }}
            >
              编辑
            </Button>
            <Popconfirm
              title="确定要删除这张卡片吗？"
              onConfirm={(e) => { e.stopPropagation(); handleDelete(); }}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                onClick={(e) => e.stopPropagation()}
              >
                删除
              </Button>
            </Popconfirm>
          </Space>
        </div>
      )}
    </div>
  );
}

export default CardItem;
