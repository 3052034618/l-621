// 分类管理页面
// 提供分类的增删改查和拖拽排序功能

import React, { useState } from 'react';
import { Card, Table, Button, Tag, Modal, Form, Input, Space, message, Popconfirm, InputNumber, ColorPicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, HolderOutlined, AppstoreOutlined } from '@ant-design/icons';

const { TextArea } = Input;

// 分类管理页面
function AdminCategoriesPage() {
  const [categories, setCategories] = useState([
    {
      key: '1',
      id: 'cat001',
      name: '编程',
      description: '编程开发相关的卡片组',
      sort: 1,
      color: '#1890ff',
      deckCount: 128,
      cardCount: 3456,
      status: 'active'
    },
    {
      key: '2',
      id: 'cat002',
      name: '数学',
      description: '数学相关的卡片组，包括初等数学、高等数学等',
      sort: 2,
      color: '#52c41a',
      deckCount: 86,
      cardCount: 2341,
      status: 'active'
    },
    {
      key: '3',
      id: 'cat003',
      name: '语言学习',
      description: '各类语言学习相关的卡片组',
      sort: 3,
      color: '#faad14',
      deckCount: 95,
      cardCount: 2890,
      status: 'active'
    },
    {
      key: '4',
      id: 'cat004',
      name: '历史',
      description: '历史知识相关的卡片组',
      sort: 4,
      color: '#f5222d',
      deckCount: 45,
      cardCount: 1234,
      status: 'active'
    },
    {
      key: '5',
      id: 'cat005',
      name: '科学',
      description: '自然科学相关的卡片组，包括物理、化学、生物等',
      sort: 5,
      color: '#722ed1',
      deckCount: 52,
      cardCount: 1567,
      status: 'active'
    },
    {
      key: '6',
      id: 'cat006',
      name: '艺术',
      description: '艺术相关的卡片组，包括音乐、美术、设计等',
      sort: 6,
      color: '#eb2f96',
      deckCount: 38,
      cardCount: 987,
      status: 'inactive'
    }
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form] = Form.useForm();
  const [selectedColor, setSelectedColor] = useState('#1890ff');

  // 表格列定义
  const columns = [
    {
      title: '排序',
      dataIndex: 'sort',
      key: 'sort',
      width: 60,
      align: 'center',
      render: () => (
        <HolderOutlined style={{ cursor: 'move', color: '#999' }} />
      )
    },
    {
      title: '分类名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: record.color
            }}
          />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '卡片组数',
      dataIndex: 'deckCount',
      key: 'deckCount',
      render: (text) => <span>{text} 组</span>
    },
    {
      title: '卡片数',
      dataIndex: 'cardCount',
      key: 'cardCount',
      render: (text) => <span>{text} 张</span>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (text) => (
        <Tag color={text === 'active' ? 'green' : 'default'}>
          {text === 'active' ? '启用' : '禁用'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description={`确定要删除分类"${record.name}"吗？`}
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
          >
            <Button
              type="primary"
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // 拖拽排序配置
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(categories);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    const updatedItems = items.map((item, index) => ({ ...item, sort: index + 1 }));
    setCategories(updatedItems);
    message.success('排序已更新');
  };

  // 添加分类
  const handleAdd = () => {
    setEditingCategory(null);
    setSelectedColor('#1890ff');
    form.resetFields();
    setModalVisible(true);
  };

  // 编辑分类
  const handleEdit = (category) => {
    setEditingCategory(category);
    setSelectedColor(category.color);
    form.setFieldsValue({
      name: category.name,
      description: category.description,
      sort: category.sort,
      status: category.status
    });
    setModalVisible(true);
  };

  // 删除分类
  const handleDelete = (id) => {
    setCategories(categories.filter((cat) => cat.id !== id));
    message.success('删除成功');
  };

  // 提交表单
  const handleSubmit = (values) => {
    if (editingCategory) {
      setCategories(
        categories.map((cat) =>
          cat.id === editingCategory.id
            ? { ...cat, ...values, color: selectedColor }
            : cat
        )
      );
      message.success('更新成功');
    } else {
      const newCategory = {
        key: String(categories.length + 1),
        id: `cat${String(categories.length + 1).padStart(3, '0')}`,
        ...values,
        color: selectedColor,
        deckCount: 0,
        cardCount: 0,
        status: 'active'
      };
      setCategories([...categories, newCategory]);
      message.success('添加成功');
    }
    setModalVisible(false);
    form.resetFields();
  };

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>分类管理</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
        >
          添加分类
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={categories}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`
          }}
        />
        <div style={{ marginTop: 16, color: '#999', fontSize: 12 }}>
          <span style={{ marginRight: 8 }}>💡</span>
          提示：拖拽排序列的图标可以调整分类顺序
        </div>
      </Card>

      {/* 添加/编辑弹窗 */}
      <Modal
        title={editingCategory ? '编辑分类' : '添加分类'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="请输入分类名称" maxLength={20} showCount />
          </Form.Item>

          <Form.Item
            name="description"
            label="分类描述"
            rules={[{ required: true, message: '请输入分类描述' }]}
          >
            <TextArea
              rows={3}
              placeholder="请输入分类描述"
              maxLength={100}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="color"
            label="分类颜色"
            required
          >
            <ColorPicker
              value={selectedColor}
              onChange={(color) => setSelectedColor(color.toHexString())}
              showText
            />
          </Form.Item>

          <Form.Item
            name="sort"
            label="排序"
            rules={[{ required: true, message: '请输入排序值' }]}
          >
            <InputNumber
              min={1}
              placeholder="排序值，数字越小越靠前"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Input.Group compact>
              <Button
                type={form.getFieldValue('status') === 'active' ? 'primary' : 'default'}
                onClick={() => form.setFieldValue('status', 'active')}
                style={{ marginRight: 8 }}
              >
                启用
              </Button>
              <Button
                type={form.getFieldValue('status') === 'inactive' ? 'primary' : 'default'}
                onClick={() => form.setFieldValue('status', 'inactive')}
                danger={form.getFieldValue('status') === 'inactive'}
              >
                禁用
              </Button>
            </Input.Group>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setModalVisible(false);
                form.resetFields();
              }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingCategory ? '保存' : '添加'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default AdminCategoriesPage;
