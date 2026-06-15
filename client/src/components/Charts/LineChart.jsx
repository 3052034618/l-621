// 折线图组件
// 基于 Chart.js 封装的折线图，支持自定义数据和样式

import React, { useEffect, useRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// 折线图组件
function LineChart({ data, options, height = 300, fill = true }) {
  const chartRef = useRef(null);

  // 默认配置
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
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
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    },
    ...options
  };

  // 处理填充效果
  const processedData = {
    ...data,
    datasets: data.datasets.map((dataset, index) => ({
      ...dataset,
      fill: fill,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      backgroundColor: fill ? `${dataset.borderColor}20` : undefined
    }))
  };

  return (
    <div style={{ height }}>
      <Line ref={chartRef} data={processedData} options={defaultOptions} />
    </div>
  );
}

export default LineChart;
