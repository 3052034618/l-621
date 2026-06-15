// 关于页面组件
// 展示应用的相关信息

import React from 'react';
import { Typography } from 'antd';

const { Title, Paragraph } = Typography;

// 关于页面组件
function AboutPage() {
  return (
    <div>
      <Title level={2}>关于我们</Title>
      <Paragraph>
        这是一个现代化的前端项目模板，使用 Vite 作为构建工具，React 作为前端框架。
      </Paragraph>
      <Paragraph>
        项目结构清晰，便于扩展和维护。
      </Paragraph>
    </div>
  );
}

export default AboutPage;
