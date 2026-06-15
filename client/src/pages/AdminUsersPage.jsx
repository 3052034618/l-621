// 用户管理页面
// 提供用户列表、启用/禁用和用户统计功能

import React, { useState } from 'react';
import { Card, Table, Button, Tag, Modal, Avatar, Space, message, Popconfirm, Input, Select, Statistic, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, UnlockOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import ProgressRing from '../components/Charts/ProgressRing.jsx';

const { Search } = Input;
const { Option } = Select;

// 用户管理页面
function AdminUsersPage() {
  const [users, setUsers] = useState([
    {
      key: '1',
      id: 'user001',
      username: 'zhangsan',
      nickname: '张三',
      email: 'zhangsan@example.com',
      avatar: '',
      role: 'user',
      status: 'active',
      registerTime: '2024-01-01 10:30',
      lastLoginTime: '2024-01-15 14:20',
      stats: {
        totalCards: 456,
        masteredCards: 320,
        totalStudyTime: 78.5,
        accuracyRate: 89.2,
        studyDays: 45
      }
    },
    {
      key: '2',
      id: 'user002',
      username: 'lisi',
      nickname: '李四',
      email: 'lisi@example.com',
      avatar: '',
      role: 'user',
      status: 'active',
      registerTime: '2024-01-05 09:15',
      lastLoginTime: '2024-01-15 16:45',
      stats: {
        totalCards: 234,
        masteredCards: 156,
        totalStudyTime: 45.2,
        accuracyRate: 82.5,
        studyDays: 28
      }
    },
    {
      key: '3',
      id: 'user003',
      username: 'wangwu',
      nickname: '王五',
      email: 'wangwu@example.com',
      avatar: '',
      role: 'user',
      status: 'inactive',
      registerTime: '2024-01-10 11:20',
      lastLoginTime: '2024-01-12 08:30',
      stats: {
        totalCards: 89,
        masteredCards: 45,
        totalStudyTime: 15.8,
        accuracyRate: 75.3,
        studyDays: 12
      }
    },
    {
      key: '4',
      id: 'user004',
      username: 'zhaoliu',
      nickname: '赵六',
      email: 'zhaoliu@example.com',
      avatar: '',
      role: 'user',
      status: 'active',
      registerTime: '2024-01-08 15:45',
      lastLoginTime: '2024-01-15 10:10',
      stats: {
        totalCards: 567,
        masteredCards: 423,
        totalStudyTime: 95.6,
        accuracyRate: 91.8,
        studyDays: 52
      }
    },
    {
      key: '5',
      id: 'user005',
      username: 'sunqi',
      nickname: '孙七',
      email: 'sunqi@example.com',
      avatar: '',
      role: 'admin',
      status: 'active',
      registerTime: '2023-12-01 09:00',
      lastLoginTime: '2024-01-15 09:00',
      stats: {
        totalCards: 1234,
        masteredCards: 987,
        totalStudyTime: 156.2,
        accuracyRate: 94.5,
        studyDays: 68
      }
    },
    {
      key: '6',
      id: 'user006',
      username: 'zhouba',
      nickname: '周八',
      email: 'zhouba@example.com',
      avatar: '',
      role: 'user',
      status: 'disabled',
      registerTime: '2024-01-02 14:30',
      lastLoginTime: '2024-01-08 16:00',
      stats: {
        totalCards: 123,
        masteredCards: 67,
        totalStudyTime: 23.4,
        accuracyRate: 78.6,
        studyDays: 15
      }
    }
  ]);

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // 过滤用户列表
  const filteredUsers = users.filter((user) => {
    const matchSearch = user.username.includes(searchText) ||
      user.nickname.includes(searchText) ||
      user.email.includes(searchText);
    const matchStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // 表格列定义
  const columns = [
    {
      title: '用户信息',
      key: 'userInfo',
      render: (_, record) => (
        <Space>
          <Avatar size="small" src={record.avatar} icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.nickname}</div>
            <div style={{ color: '#999', fontSize: 12 }}>@{record.username}</div>
          </div>
        </Space>
      )
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (text) => (
        <Tag color={text === 'admin' ? 'red' : 'blue'}>
          {text === 'admin' ? '管理员' : '普通用户'}
        </Tag>
      )
    },
    {
      title: '学习卡片',
      key: 'studyCards',
      render: (_, record) => (
        <span>{record.stats.masteredCards}/{record.stats.totalCards} 张</span>
      )
    },
    {
      title: '正确率',
      key: 'accuracyRate',
      render: (_, record) => (
        <Tag color={record.stats.accuracyRate >= 85 ? 'green' : record.stats.accuracyRate >= 70 ? 'orange' : 'red'}>
          {record.stats.accuracyRate}%
        </Tag>
      )
    },
    {
      title: '学习时长',
      key: 'studyTime',
      render: (_, record) => (
        <span>{record.stats.totalStudyTime.toFixed(1)} 小时</span>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (text) => {
        const colorMap = {
          active: 'green',
          inactive: 'orange',
          disabled: 'red'
        };
        const textMap = {
          active: '正常',
          inactive: '未激活',
          disabled: '已禁用'
        };
        return <Tag color={colorMap[text]}>{textMap[text]}</Tag>;
      }
    },
    {
      title: '注册时间',
      dataIndex: 'registerTime',
      key: 'registerTime',
      ellipsis: true
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status !== 'disabled' ? (
            <Popconfirm
              title="确认禁用"
              description={`确定要禁用用户"${record.nickname}"吗？禁用后用户将无法登录。`}
              onConfirm={() => handleToggleStatus(record.id, 'disabled')}
              okText="确认"
              cancelText="取消"
            >
              <Button
                type="primary"
                size="small"
                danger
                icon={<LockOutlined />}
              >
                禁用
              </Button>
            </Popconfirm>
          ) : (
            <Popconfirm
              title="确认启用"
              description={`确定要启用用户"${record.nickname}"吗？`}
              onConfirm={() => handleToggleStatus(record.id, 'active')}
              okText="确认"
              cancelText="取消"
            >
              <Button
                type="primary"
                size="small"
                icon={<UnlockOutlined />}
                style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              >
                启用
              </Button>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ];

  // 查看用户详情
  const handleViewDetail = (user) => {
    setCurrentUser(user);
    setDetailVisible(true);
  };

  // 切换用户状态
  const handleToggleStatus = (userId, newStatus) => {
    setUsers(
      users.map((user) =>
        user.id === userId ? { ...user, status: newStatus } : user
      )
    );
    message.success(
      newStatus === 'disabled' ? '用户已禁用' : '用户已启用'
    );
  };

  // 统计数据
  const userStats = {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.status === 'active').length,
    disabledUsers: users.filter((u) => u.status === 'disabled').length,
    newUsersToday: 12
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: '0 0 16px 0' }}>用户管理</h2>

        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="总用户数"
                value={userStats.totalUsers}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="正常用户"
                value={userStats.activeUsers}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="已禁用用户"
                value={userStats.disabledUsers}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic
                title="今日新增"
                value={userStats.newUsersToday}
                valueStyle={{ color: '#722ed1' }}
                suffix={<Tag color="green">+{userStats.newUsersToday}</Tag>}
              />
            </Card>
          </Col>
        </Row>
      </div>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <Search
            placeholder="搜索用户名、昵称或邮箱"
            allowClear
            enterButton={<SearchOutlined />}
            size="middle"
            style={{ maxWidth: 350, width: '100%' }}
            onSearch={(value) => setSearchText(value)}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Select
            placeholder="按状态筛选"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 150 }}
            allowClear
          >
            <Option value="all">全部</Option>
            <Option value="active">正常</Option>
            <Option value="inactive">未激活</Option>
            <Option value="disabled">已禁用</Option>
          </Select>
        </div>

        <Table
          columns={columns}
          dataSource={filteredUsers}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`
          }}
        />
      </Card>

      {/* 用户详情弹窗 */}
      <Modal
        title="用户详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>
        ]}
        width={700}
      >
        {currentUser && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
              <Avatar size={64} src={currentUser.avatar} icon={<UserOutlined />} />
              <div style={{ marginLeft: 16 }}>
                <h3 style={{ margin: '0 0 4px 0' }}>{currentUser.nickname}</h3>
                <p style={{ margin: 0, color: '#999' }}>@{currentUser.username}</p>
                <p style={{ margin: '4px 0 0 0', color: '#999' }}>{currentUser.email}</p>
              </div>
            </div>

            <div style={{ padding: 16, backgroundColor: '#f5f5f5', borderRadius: 4, marginBottom: 24 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>注册时间</div>
                  <div>{currentUser.registerTime}</div>
                </Col>
                <Col span={8}>
                  <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>最后登录</div>
                  <div>{currentUser.lastLoginTime}</div>
                </Col>
                <Col span={8}>
                  <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>状态</div>
                  <Tag color={currentUser.status === 'active' ? 'green' : currentUser.status === 'inactive' ? 'orange' : 'red'}>
                    {currentUser.status === 'active' ? '正常' : currentUser.status === 'inactive' ? '未激活' : '已禁用'}
                  </Tag>
                </Col>
              </Row>
            </div>

            <h4 style={{ marginBottom: 16 }}>学习统计</h4>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={12} sm={6}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="学习天数"
                    value={currentUser.stats.studyDays}
                    suffix="天"
                    valueStyle={{ fontSize: 20 }}
                  />
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="总卡片数"
                    value={currentUser.stats.totalCards}
                    suffix="张"
                    valueStyle={{ fontSize: 20 }}
                  />
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="已掌握"
                    value={currentUser.stats.masteredCards}
                    suffix="张"
                    valueStyle={{ fontSize: 20, color: '#52c41a' }}
                  />
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="学习时长"
                    value={currentUser.stats.totalStudyTime}
                    precision={1}
                    suffix="小时"
                    valueStyle={{ fontSize: 20 }}
                  />
                </div>
              </Col>
            </Row>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 48 }}>
              <ProgressRing
                progress={currentUser.stats.accuracyRate}
                size={140}
                strokeWidth={10}
                color="#1890ff"
                label={`${currentUser.stats.accuracyRate}%`}
                subLabel="正确率"
              />
              <ProgressRing
                progress={(currentUser.stats.masteredCards / currentUser.stats.totalCards * 100)}
                size={140}
                strokeWidth={10}
                color="#52c41a"
                label={`${((currentUser.stats.masteredCards / currentUser.stats.totalCards * 100).toFixed(1)}%`}
                subLabel="掌握率"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminUsersPage;
