// 饼图组件
// 基于 Chart.js 封装的饼图/环形图，支持自定义数据和样式

import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

// 饼图组件
function PieChart({ data, options, height = 300, type = 'doughnut' }) {
  // 默认配置
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: type === 'doughnut' ? '60%' : '0%',
    plugins: {
      legend: {
        position: 'right',
        labels: {
          font: {
            size: 12
          },
          padding: 15
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
    ...options
  };

  const ChartComponent = type === 'pie' ? Pie : Doughnut;

  return (
    <div style={{ height }}>
      <ChartComponent data={data} options={defaultOptions} />
    </div>
  );
}

export default PieChart;
