// 环形进度条组件
// 基于 SVG 实现的环形进度条，支持自定义颜色和大小

import React from 'react';

// 环形进度条组件
function ProgressRing({ 
  progress = 0, 
  size = 120, 
  strokeWidth = 8, 
  color = '#1890ff', 
  bgColor = '#f0f0f0',
  showLabel = true,
  label = '',
  subLabel = ''
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* 背景圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
        />
        {/* 进度圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      {/* 文字标签 */}
      {showLabel && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <span style={{ fontSize: size * 0.25, fontWeight: 'bold', color }}>
            {label || `${Math.round(progress)}%`}
          </span>
          {subLabel && (
            <span style={{ fontSize: size * 0.12, color: '#999' }}>
              {subLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default ProgressRing;
