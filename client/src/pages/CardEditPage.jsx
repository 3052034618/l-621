// 创建/编辑卡片页面
// 用于新建或编辑卡片的表单页面，支持预览功能

import React, { useState, useEffect } from 'react';
import { Card, Button, message, Typography, Space, Row, Col, Divider, Modal } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import CardForm from '../components/Card/CardForm.jsx';
import CardItem from '../components/Card/CardItem.jsx';

const { Title } = Typography;

// 模拟卡片数据（编辑时使用）
const mockCard = {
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
  difficulty: 'easy'
};

// 创建/编辑卡片页面组件
function CardEditPage() {
  const navigate = useNavigate();
  const { deckId, cardId } = useParams();
  const [loading, setLoading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [cardData, setCardData] = useState({
    front: { text: '', image: '', audio: '' },
    back: { text: '', image: '', audio: '' },
    hint: '',
    difficulty: 'medium'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // 判断是否为编辑模式
  useEffect(() => {
    if (cardId && cardId !== 'new') {
      setIsEditing(true);
      // 模拟加载编辑数据
      setCardData(mockCard);
    }
  }, [cardId]);

  // 处理返回
  const handleBack = () => {
    navigate(`/decks/${deckId}`);
  };

  // 处理卡片数据变化
  const handleCardDataChange = (data) => {
    setCardData(data);
    // 清除对应字段的错误
    if (data.front.text) {
      setFormErrors(prev => ({ ...prev, frontText: '' }));
    }
    if (data.back.text) {
      setFormErrors(prev => ({ ...prev, backText: '' }));
    }
  };

  // 验证表单
  const validateForm = () => {
    const errors = {};
    if (!cardData.front.text.trim()) {
      errors.frontText = '卡片正面内容不能为空';
    }
    if (!cardData.back.text.trim()) {
      errors.backText = '卡片背面内容不能为空';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 处理保存
  const handleSave = async () => {
    if (!validateForm()) {
      message.error('请填写必要信息');
      return;
    }

    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (isEditing) {
        message.success('卡片更新成功');
      } else {
        message.success('卡片创建成功');
      }
      navigate(`/decks/${deckId}`);
    } catch (error) {
      message.error('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 处理保存并继续
  const handleSaveAndContinue = async () => {
    if (!validateForm()) {
      message.error('请填写必要信息');
      return;
    }

    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('卡片创建成功，继续添加下一张');
      // 重置表单
      setCardData({
        front: { text: '', image: '', audio: '' },
        back: { text: '', image: '', audio: '' },
        hint: '',
        difficulty: 'medium'
      });
      setFormErrors({});
    } catch (error) {
      message.error('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 处理预览
  const handlePreview = () => {
    if (!validateForm()) {
      message.error('请填写卡片正面和背面内容后再预览');
      return;
    }
    setPreviewVisible(true);
  };

  // 处理取消
  const handleCancel = () => {
    handleBack();
  };

  return (
    <div>
      {/* 返回按钮和标题 */}
      <div style={{ marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack} style={{ marginBottom: 16 }}>
          返回卡片组详情
        </Button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={2} style={{ margin: 0 }}>
            {isEditing ? '编辑卡片' : '创建卡片'}
          </Title>
          <Button icon={<EyeOutlined />} onClick={handlePreview}>
            预览
          </Button>
        </div>
      </div>

      <Row gutter={24}>
        {/* 表单区域 */}
        <Col xs={24} lg={16}>
          <CardForm
            value={cardData}
            onChange={handleCardDataChange}
            errors={formErrors}
          />

          {/* 操作按钮 */}
          <Divider />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Space>
              <Button size="large" onClick={handleCancel}>
                取消
              </Button>
              {!isEditing && (
                <Button
                  size="large"
                  onClick={handleSaveAndContinue}
                  loading={loading}
                >
                  保存并继续
                </Button>
              )}
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={loading}
                size="large"
              >
                {isEditing ? '更新' : '创建'}
              </Button>
            </Space>
          </div>
        </Col>

        {/* 实时预览区域 */}
        <Col xs={24} lg={8}>
          <Card title="实时预览">
            <div style={{ position: 'sticky', top: 24 }}>
              {cardData.front.text || cardData.back.text ? (
                <CardItem card={cardData} showActions={false} />
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#8c8c8c' }}>
                  <p>填写卡片内容后</p>
                  <p>这里会显示实时预览</p>
                </div>
              )}

              <Divider />
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                <p style={{ marginBottom: 8 }}>💡 提示：</p>
                <ul style={{ marginLeft: 16 }}>
                  <li style={{ marginBottom: 4 }}>正面和背面内容不能为空</li>
                  <li style={{ marginBottom: 4 }}>可以添加图片和音频丰富卡片内容</li>
                  <li style={{ marginBottom: 4 }}>提示信息可以帮助记忆</li>
                  <li>难度选择会影响学习间隔算法</li>
                </ul>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 预览弹窗 */}
      <Modal
        title="卡片预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>
        ]}
        width={600}
      >
        <CardItem card={cardData} showActions={false} />
      </Modal>
    </div>
  );
}

export default CardEditPage;
