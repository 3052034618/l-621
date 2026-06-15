// 内容审核页面
// 展示待审核卡片组列表，提供审核操作功能

import React, { useState } from 'react';
import { Card, Table, Button, Tag, Modal, Form, Input, List, Avatar, Space, message, Popconfirm } from 'antd';
import { CheckOutlined, CloseOutlined, EyeOutlined, UserOutlined, ClockCircleOutlined, FileTextOutlined } from '@ant-design/icons';

const { TextArea } = Input;

// 内容审核页面
function AdminReviewPage() {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [currentDeck, setCurrentDeck] = useState(null);
  const [reviewType, setReviewType] = useState(null);
  const [form] = Form.useForm();

  // 待审核卡片组数据
  const pendingDecks = [
    {
      key: '1',
      id: 'deck001',
      name: 'Python基础编程',
      author: '张三',
      authorId: 'user001',
      category: '编程',
      cardCount: 45,
      submitTime: '2024-01-15 10:30',
      description: '包含Python基础语法、数据类型、循环结构等核心知识点',
      status: 'pending',
      cards: [
        { id: 'card001', front: 'Python中如何定义函数？', back: '使用def关键字，例如：def func_name(params):' },
        { id: 'card002', front: 'Python的列表和元组有什么区别？', back: '列表是可变的，元组是不可变的；列表用[]，元组用()' },
        { id: 'card003', front: 'Python中的字典是什么？', back: '字典是键值对的无序集合，使用{}表示，键必须唯一' }
      ]
    },
    {
      key: '2',
      id: 'deck002',
      name: '英语四级词汇',
      author: '李四',
      authorId: 'user002',
      category: '语言学习',
      cardCount: 120,
      submitTime: '2024-01-15 14:20',
      description: '大学英语四级核心词汇，包含词义、例句和搭配',
      status: 'pending',
      cards: [
        { id: 'card004', front: 'abandon', back: 'v. 放弃，抛弃；例句：He abandoned his car in the snow.' },
        { id: 'card005', front: 'ability', back: 'n. 能力，才能；搭配：have the ability to do sth.' }
      ]
    },
    {
      key: '3',
      id: 'deck003',
      name: '高等数学公式',
      author: '王五',
      authorId: 'user003',
      category: '数学',
      cardCount: 88,
      submitTime: '2024-01-15 16:45',
      description: '高等数学核心公式汇总，包括微积分、线性代数等',
      status: 'pending',
      cards: [
        { id: 'card006', front: '导数的定义', back: 'f\'(x) = lim(h→0) [f(x+h) - f(x)] / h' },
        { id: 'card007', front: '积分基本公式', back: '∫x^n dx = x^(n+1)/(n+1) + C (n≠-1)' }
      ]
    },
    {
      key: '4',
      id: 'deck004',
      name: '中国历史朝代',
      author: '赵六',
      authorId: 'user004',
      category: '历史',
      cardCount: 35,
      submitTime: '2024-01-16 09:15',
      description: '中国历史主要朝代的时间、都城、重要事件等',
      status: 'pending',
      cards: [
        { id: 'card008', front: '秦朝建立时间', back: '公元前221年，秦始皇统一六国' },
        { id: 'card009', front: '唐朝开国皇帝', back: '唐高祖李渊，618年建立唐朝' }
      ]
    },
    {
      key: '5',
      id: 'deck005',
      name: 'JavaScript高级特性',
      author: '孙七',
      authorId: 'user005',
      category: '编程',
      cardCount: 67,
      submitTime: '2024-01-16 11:30',
      description: 'JavaScript闭包、原型链、异步编程等高级知识点',
      status: 'pending',
      cards: [
        { id: 'card010', front: '什么是闭包？', back: '闭包是指有权访问另一个函数作用域中变量的函数' },
        { id: 'card011', front: 'Promise的三种状态', back: 'pending（进行中）、fulfilled（已成功）、rejected（已失败）' }
      ]
    }
  ];

  // 表格列定义
  const columns = [
    {
      title: '卡片组名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <FileTextOutlined style={{ color: '#1890ff' }} />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      render: (text) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '卡片数量',
      dataIndex: 'cardCount',
      key: 'cardCount',
      render: (text) => <span>{text} 张</span>
    },
    {
      title: '提交时间',
      dataIndex: 'submitTime',
      key: 'submitTime',
      render: (text) => (
        <Space>
          <ClockCircleOutlined style={{ color: '#999' }} />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: () => <Tag color="orange">待审核</Tag>
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handlePreview(record)}
          >
            预览
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<CheckOutlined />}
            onClick={() => handleApprove(record)}
            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
          >
            通过
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<CloseOutlined />}
            danger
            onClick={() => handleReject(record)}
          >
            拒绝
          </Button>
        </Space>
      )
    }
  ];

  // 预览卡片组
  const handlePreview = (deck) => {
    setCurrentDeck(deck);
    setPreviewVisible(true);
  };

  // 通过审核
  const handleApprove = (deck) => {
    setCurrentDeck(deck);
    setReviewType('approve');
    setReviewModalVisible(true);
  };

  // 拒绝审核
  const handleReject = (deck) => {
    setCurrentDeck(deck);
    setReviewType('reject');
    setReviewModalVisible(true);
  };

  // 提交审核结果
  const handleReviewSubmit = (values) => {
    console.log('审核结果:', {
      deckId: currentDeck.id,
      type: reviewType,
      opinion: values.opinion
    });
    message.success(`${reviewType === 'approve' ? '通过' : '拒绝'}审核成功`);
    setReviewModalVisible(false);
    form.resetFields();
  };

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>内容审核</h2>
        <Tag color="orange" style={{ fontSize: 14, padding: '4px 12px' }}>
          待审核：{pendingDecks.length} 个
        </Tag>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={pendingDecks}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`
          }}
        />
      </Card>

      {/* 预览弹窗 */}
      <Modal
        title={`预览：${currentDeck?.name || ''}`}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>
        ]}
        width={800}
      >
        {currentDeck && (
          <div>
            <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 4 }}>
              <p style={{ margin: '0 0 8px 0' }}>
                <strong>描述：</strong>{currentDeck.description}
              </p>
              <p style={{ margin: 0 }}>
                <strong>卡片数量：</strong>{currentDeck.cardCount} 张
              </p>
            </div>
            <List
              header={<div style={{ fontWeight: 'bold' }}>卡片内容预览（前{Math.min(3, currentDeck.cards.length)}张）</div>}
              bordered
              dataSource={currentDeck.cards}
              renderItem={(card) => (
                <List.Item key={card.id}>
                  <div style={{ width: '100%' }}>
                    <div style={{ marginBottom: 8 }}>
                      <Tag color="blue">正面</Tag>
                      <span>{card.front}</span>
                    </div>
                    <div>
                      <Tag color="green">背面</Tag>
                      <span>{card.back}</span>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </div>
        )}
      </Modal>

      {/* 审核弹窗 */}
      <Modal
        title={reviewType === 'approve' ? '审核通过' : '审核拒绝'}
        open={reviewModalVisible}
        onCancel={() => {
          setReviewModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleReviewSubmit}
        >
          <Form.Item
            name="opinion"
            label={reviewType === 'approve' ? '审核意见（选填）' : '拒绝原因（必填）'}
            rules={reviewType === 'reject' ? [{ required: true, message: '请输入拒绝原因' }] : []}
          >
            <TextArea
              rows={4}
              placeholder={reviewType === 'approve' ? '请输入审核意见（可选）' : '请输入拒绝原因，将反馈给用户'}
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setReviewModalVisible(false);
                form.resetFields();
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit" danger={reviewType === 'reject'}>
                确认{reviewType === 'approve' ? '通过' : '拒绝'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default AdminReviewPage;
