// 卡片表单组件
// 可复用的卡片编辑表单，支持文本、图片、音频输入和实时预览

import React from 'react';
import { Card, Input, Select, Upload, message, Typography, Row, Col, Radio, Tabs } from 'antd';
import { PlusOutlined, DeleteOutlined, SoundOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;
const { Text, Title } = Typography;

// 难度选项
const difficultyOptions = [
  { label: '简单', value: 'easy' },
  { label: '中等', value: 'medium' },
  { label: '困难', value: 'hard' }
];

// 卡片表单组件
function CardForm({ value, onChange, errors = {} }) {
  // 更新卡片数据
  const updateCardData = (path, newValue) => {
    const newData = JSON.parse(JSON.stringify(value));
    const keys = path.split('.');
    let current = newData;
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = newValue;
    onChange(newData);
  };

  // 处理文本变化
  const handleTextChange = (path, e) => {
    updateCardData(path, e.target.value);
  };

  // 处理难度变化
  const handleDifficultyChange = (e) => {
    updateCardData('difficulty', e.target.value);
  };

  // 处理图片上传
  const handleImageUpload = (path, file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      updateCardData(path, e.target.result);
      message.success('图片上传成功');
    };
    reader.readAsDataURL(file);
    return false; // 阻止自动上传
  };

  // 处理音频上传
  const handleAudioUpload = (path, file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      updateCardData(path, e.target.result);
      message.success('音频上传成功');
    };
    reader.readAsDataURL(file);
    return false; // 阻止自动上传
  };

  // 处理移除图片
  const handleRemoveImage = (path) => {
    updateCardData(path, '');
    message.success('图片已移除');
  };

  // 处理移除音频
  const handleRemoveAudio = (path) => {
    updateCardData(path, '');
    message.success('音频已移除');
  };

  // 图片上传前校验
  const beforeImageUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('请上传图片文件');
      return false;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('图片大小不能超过 5MB');
      return false;
    }
    return true;
  };

  // 音频上传前校验
  const beforeAudioUpload = (file) => {
    const isAudio = file.type.startsWith('audio/');
    if (!isAudio) {
      message.error('请上传音频文件');
      return false;
    }
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error('音频大小不能超过 10MB');
      return false;
    }
    return true;
  };

  // 渲染内容编辑区域
  const renderContentEditor = (side) => {
    const content = value[side];
    const label = side === 'front' ? '正面' : '背面';
    const errorKey = side === 'front' ? 'frontText' : 'backText';

    return (
      <Card title={`卡片${label}`} style={{ marginBottom: 16 }}>
        {/* 文本输入 */}
        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>
            {label}内容 <Text type="danger">*</Text>
          </Text>
          <TextArea
            rows={4}
            placeholder={`请输入卡片${label}内容`}
            value={content.text}
            onChange={(e) => handleTextChange(`${side}.text`, e)}
            showCount
            maxLength={1000}
            status={errors[errorKey] ? 'error' : ''}
          />
          {errors[errorKey] && (
            <Text type="danger" style={{ fontSize: 12 }}>
              {errors[errorKey]}
            </Text>
          )}
        </div>

        <Row gutter={16}>
          {/* 图片上传 */}
          <Col xs={24} sm={12}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              图片（可选）
            </Text>
            {content.image ? (
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <img
                  src={content.image}
                  alt={`${side} image`}
                  style={{
                    width: '100%',
                    maxHeight: 150,
                    objectFit: 'cover',
                    borderRadius: 8
                  }}
                />
                <Button
                  type="primary"
                  danger
                  icon={<DeleteOutlined />}
                  size="small"
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8
                  }}
                  onClick={() => handleRemoveImage(`${side}.image`)}
                />
              </div>
            ) : (
              <Upload
                showUploadList={false}
                beforeUpload={beforeImageUpload}
                customRequest={({ file }) => handleImageUpload(`${side}.image`, file)}
                accept="image/*"
              >
                <div
                  style={{
                    border: '2px dashed #d9d9d9',
                    borderRadius: 8,
                    padding: '30px 20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'border-color 0.3s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1890ff'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
                >
                  <PlusOutlined style={{ fontSize: 32, color: '#8c8c8c' }} />
                  <div style={{ marginTop: 8, color: '#8c8c8c' }}>
                    点击上传图片
                  </div>
                  <div style={{ fontSize: 12, color: '#bfbfbf' }}>
                    JPG/PNG，不超过 5MB
                  </div>
                </div>
              </Upload>
            )}
          </Col>

          {/* 音频上传 */}
          <Col xs={24} sm={12}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              音频（可选）
            </Text>
            {content.audio ? (
              <div>
                <audio controls src={content.audio} style={{ width: '100%', marginBottom: 8 }} />
                <Button
                  type="primary"
                  danger
                  icon={<DeleteOutlined />}
                  size="small"
                  onClick={() => handleRemoveAudio(`${side}.audio`)}
                >
                  移除音频
                </Button>
              </div>
            ) : (
              <Upload
                showUploadList={false}
                beforeUpload={beforeAudioUpload}
                customRequest={({ file }) => handleAudioUpload(`${side}.audio`, file)}
                accept="audio/*"
              >
                <div
                  style={{
                    border: '2px dashed #d9d9d9',
                    borderRadius: 8,
                    padding: '30px 20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'border-color 0.3s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1890ff'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
                >
                  <SoundOutlined style={{ fontSize: 32, color: '#8c8c8c' }} />
                  <div style={{ marginTop: 8, color: '#8c8c8c' }}>
                    点击上传音频
                  </div>
                  <div style={{ fontSize: 12, color: '#bfbfbf' }}>
                    MP3/WAV，不超过 10MB
                  </div>
                </div>
              </Upload>
            )}
          </Col>
        </Row>
      </Card>
    );
  };

  return (
    <div>
      {/* 正面和背面编辑选项卡 */}
      <Tabs defaultActiveKey="front" size="large">
        <TabPane tab="正面内容" key="front">
          {renderContentEditor('front')}
        </TabPane>
        <TabPane tab="背面内容" key="back">
          {renderContentEditor('back')}
        </TabPane>
      </Tabs>

      {/* 提示信息和难度选择 */}
      <Row gutter={16}>
        <Col xs={24} sm={16}>
          <Card title="提示信息（可选）">
            <TextArea
              rows={2}
              placeholder="输入记忆提示，帮助你更好地记住这张卡片"
              value={value.hint}
              onChange={(e) => handleTextChange('hint', e)}
              showCount
              maxLength={200}
            />
            <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
              提示信息会在学习时显示在卡片背面，帮助你回忆答案
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card title="难度选择">
            <Radio.Group
              value={value.difficulty}
              onChange={handleDifficultyChange}
              style={{ width: '100%' }}
            >
              {difficultyOptions.map((option) => (
                <Radio.Button
                  key={option.value}
                  value={option.value}
                  style={{ width: '33.33%', textAlign: 'center' }}
                >
                  {option.label}
                </Radio.Button>
              ))}
            </Radio.Group>
            <Text type="secondary" style={{ fontSize: 12, marginTop: 12, display: 'block' }}>
              难度会影响学习间隔算法，建议根据实际情况选择
            </Text>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default CardForm;
