// 柱状图组件
// 基于 Chart.js 封装的柱状图，支持自定义数据和样式

import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// 柱状图组件
function BarChart({ data, options, height = 300, horizontal = false }) {
  // 默认配置
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    },
    ...options
  };

  // 处理柱状图样式
  const processedData = {
    ...data,
    datasets: data.datasets.map((dataset) => ({
      ...dataset,
      borderRadius: 4,
      borderSkipped: false
    }))
  };

  return (
    <div style={{ height }}>
      <Bar data={processedData} options={defaultOptions} />
    </div>
  );
}

export default BarChart;
