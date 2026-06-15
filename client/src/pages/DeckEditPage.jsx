// 创建/编辑卡片组页面
// 用于新建或编辑卡片组的表单页面

import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Input, Select, Upload, message, Typography, Space, Row, Col } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// 分类选项
const categories = ['语言学习', '编程开发', '历史', '数学', '科学', '其他'];

// 模拟卡片组数据（编辑时使用）
const mockDeck = {
  id: 1,
  name: '英语四级核心词汇',
  description: '包含英语四级考试核心词汇，共500个高频单词',
  category: '语言学习',
  tags: ['英语', '四级', '词汇'],
  cover: 'https://picsum.photos/300/200?random=1'
};

// 创建/编辑卡片组页面组件
function DeckEditPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [coverImage, setCoverImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // 判断是否为编辑模式
  useEffect(() => {
    if (id && id !== 'new') {
      setIsEditing(true);
      // 模拟加载编辑数据
      form.setFieldsValue({
        name: mockDeck.name,
        description: mockDeck.description,
        category: mockDeck.category,
        tags: mockDeck.tags
      });
      setCoverImage(mockDeck.cover);
    }
  }, [id, form]);

  // 处理返回
  const handleBack = () => {
    if (id && id !== 'new') {
      navigate(`/decks/${id}`);
    } else {
      navigate('/decks');
    }
  };

  // 处理表单提交
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));

      const deckData = {
        ...values,
        cover: coverImage || `https://picsum.photos/300/200?random=${Date.now()}`
      };

      if (isEditing) {
        message.success('卡片组更新成功');
        navigate(`/decks/${id}`);
      } else {
        message.success('卡片组创建成功');
        navigate('/decks');
      }
    } catch (error) {
      message.error('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 处理封面上传
  const handleCoverUpload = (info) => {
    if (info.file.status === 'done') {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCoverImage(e.target.result);
      };
      reader.readAsDataURL(info.file.originFileObj);
      message.success('封面上传成功');
    } else if (info.file.status === 'error') {
      message.error('封面上传失败');
    }
  };

  // 封面上传前的校验
  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('请上传图片文件');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过 2MB');
      return false;
    }
    return false; // 阻止自动上传，手动处理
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
          返回
        </Button>
        <Title level={2} style={{ margin: 0 }}>
          {isEditing ? '编辑卡片组' : '创建卡片组'}
        </Title>
      </div>

      <Row gutter={24}>
        {/* 表单区域 */}
        <Col xs={24} md={16}>
          <Card>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                category: '语言学习',
                tags: []
              }}
            >
              {/* 名称输入 */}
              <Form.Item
                name="name"
                label="卡片组名称"
                rules={[
                  { required: true, message: '请输入卡片组名称' },
                  { min: 2, message: '名称至少2个字符' },
                  { max: 50, message: '名称不能超过50个字符' }
                ]}
              >
                <Input placeholder="请输入卡片组名称" size="large" />
              </Form.Item>

              {/* 描述输入 */}
              <Form.Item
                name="description"
                label="描述"
                rules={[
                  { required: true, message: '请输入卡片组描述' },
                  { min: 10, message: '描述至少10个字符' },
                  { max: 500, message: '描述不能超过500个字符' }
                ]}
              >
                <TextArea
                  rows={4}
                  placeholder="请输入卡片组描述，介绍卡片组的内容和用途"
                  showCount
                  maxLength={500}
                />
              </Form.Item>

              {/* 分类选择 */}
              <Form.Item
                name="category"
                label="分类"
                rules={[
                  { required: true, message: '请选择分类' }
                ]}
              >
                <Select placeholder="请选择分类" size="large">
                  {categories.map(category => (
                    <Option key={category} value={category}>
                      {category}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              {/* 标签输入 */}
              <Form.Item
                name="tags"
                label="标签"
                rules={[
                  { required: true, message: '请至少输入一个标签' }
                ]}
              >
                <Select
                  mode="tags"
                  placeholder="请输入标签，按回车确认"
                  size="large"
                  tokenSeparators={[',', '，']}
                  maxTagCount="responsive"
                />
              </Form.Item>

              {/* 操作按钮 */}
              <Form.Item style={{ marginTop: 24, marginBottom: 0 }}>
                <Space>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    loading={loading}
                    size="large"
                  >
                    {isEditing ? '更新' : '创建'}
                  </Button>
                  <Button size="large" onClick={handleCancel}>
                    取消
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* 封面上传区域 */}
        <Col xs={24} md={8}>
          <Card title="封面图片">
            <div style={{ textAlign: 'center' }}>
              {coverImage ? (
                <div style={{ marginBottom: 16 }}>
                  <img
                    src={coverImage}
                    alt="封面预览"
                    style={{
                      width: '100%',
                      maxHeight: 200,
                      objectFit: 'cover',
                      borderRadius: 8,
                      marginBottom: 12
                    }}
                  />
                  <Button
                    type="text"
                    danger
                    onClick={() => setCoverImage(null)}
                  >
                    移除封面
                  </Button>
                </div>
              ) : (
                <Upload
                  showUploadList={false}
                  customRequest={({ file }) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      setCoverImage(e.target.result);
                      message.success('封面上传成功');
                    };
                    reader.readAsDataURL(file);
                  }}
                  beforeUpload={beforeUpload}
                  onChange={handleCoverUpload}
                  accept="image/*"
                >
                  <div
                    style={{
                      border: '2px dashed #d9d9d9',
                      borderRadius: 8,
                      padding: '40px 20px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'border-color 0.3s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1890ff'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
                  >
                    <PlusOutlined style={{ fontSize: 48, color: '#8c8c8c' }} />
                    <div style={{ marginTop: 12, color: '#8c8c8c' }}>
                      点击上传封面图片
                    </div>
                    <div style={{ marginTop: 4, fontSize: 12, color: '#bfbfbf' }}>
                      支持 JPG、PNG 格式，不超过 2MB
                    </div>
                  </div>
                </Upload>
              )}
              <div style={{ marginTop: 16, fontSize: 12, color: '#8c8c8c', textAlign: 'left' }}>
                <p>• 建议尺寸：800 x 400 像素</p>
                <p>• 支持格式：JPG、PNG</p>
                <p>• 文件大小：不超过 2MB</p>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default DeckEditPage;
