import React, { useRef, useEffect, useState } from 'react';

function StockChart({ data, symbol }) {
  const canvasRef = useRef(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [hoverCoords, setHoverCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    
    // Set high-DPI scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Clear background
    ctx.fillStyle = '#fafbfc';
    ctx.fillRect(0, 0, width, height);

    // Padding parameters
    const paddingLeft = 10;
    const paddingRight = 70;
    const paddingTop = 40;
    const paddingBottom = 40;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    // Find min and max values to scale Y-axis
    const highs = data.map(d => d.high);
    const lows = data.map(d => d.low);
    const maxVal = Math.max(...highs);
    const minVal = Math.min(...lows);
    const valRange = maxVal - minVal;
    
    // Add margin to min/max
    const yMax = maxVal + valRange * 0.1;
    const yMin = minVal - valRange * 0.1;
    const yRange = yMax - yMin;

    // Helper for scaling prices to pixel Y coordinates
    const getScaleY = (val) => {
      return paddingTop + chartHeight * (1 - (val - yMin) / yRange);
    };

    // Draw horizontal grid lines and prices
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#718096';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'left';

    const numGridLines = 5;
    for (let i = 0; i <= numGridLines; i++) {
      const val = yMin + (yRange / numGridLines) * i;
      const y = getScaleY(val);
      
      // Draw grid line
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(paddingLeft + chartWidth, y);
      ctx.stroke();

      // Draw price label
      ctx.fillText(val.toFixed(4), paddingLeft + chartWidth + 10, y + 4);
    }

    // Width of each candle column
    const numCandles = data.length;
    const candleWidth = (chartWidth / numCandles) * 0.7;
    const colSpacing = chartWidth / numCandles;

    // Draw Candlesticks
    data.forEach((d, idx) => {
      const x = paddingLeft + idx * colSpacing + colSpacing / 2;
      const yOpen = getScaleY(d.open);
      const yClose = getScaleY(d.close);
      const yHigh = getScaleY(d.high);
      const yLow = getScaleY(d.low);

      const isGreen = d.close >= d.open;
      const themeColor = isGreen ? '#10b981' : '#ef4444';

      // 1. Draw Wick (High to Low line)
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, yHigh);
      ctx.lineTo(x, yLow);
      ctx.stroke();

      // 2. Draw Candle Body (Open to Close block)
      ctx.fillStyle = themeColor;
      const rectHeight = Math.max(Math.abs(yClose - yOpen), 2); // Ensure min height of 2px
      const rectY = Math.min(yOpen, yClose);
      ctx.fillRect(x - candleWidth / 2, rectY, candleWidth, rectHeight);

      // Draw border if needed (e.g. hollow candles)
      // ctx.strokeStyle = themeColor;
      // ctx.strokeRect(x - candleWidth / 2, rectY, candleWidth, rectHeight);
      
      // Draw vertical guidelines & horizontal hover line if hovered
      if (hoverIndex === idx) {
        // Vertical dashed line
        ctx.strokeStyle = '#cbd5e1';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, paddingTop);
        ctx.lineTo(x, paddingTop + chartHeight);
        ctx.stroke();

        // Horizontal dashed line matching active close
        ctx.beginPath();
        ctx.moveTo(paddingLeft, yClose);
        ctx.lineTo(paddingLeft + chartWidth, yClose);
        ctx.stroke();
        ctx.setLineDash([]); // Reset
      }
    });

    // Draw X-axis timestamps (draw every 10 candles for spacing)
    ctx.fillStyle = '#718096';
    ctx.textAlign = 'center';
    data.forEach((d, idx) => {
      if (idx % 10 === 0) {
        const x = paddingLeft + idx * colSpacing + colSpacing / 2;
        ctx.fillText(d.time, x, height - 15);
      }
    });

    // Draw outline border
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(paddingLeft, paddingTop, chartWidth, chartHeight);

  }, [data, hoverIndex]);

  // Handle Mouse Hover tracking
  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || !data || data.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const paddingLeft = 10;
    const paddingRight = 70;
    const chartWidth = canvas.offsetWidth - paddingLeft - paddingRight;
    const colSpacing = chartWidth / data.length;

    // Calculate which index mouse is hovering over
    const idx = Math.floor((mouseX - paddingLeft) / colSpacing);
    if (idx >= 0 && idx < data.length) {
      setHoverIndex(idx);
      setHoverCoords({ x: mouseX, y: mouseY });
    } else {
      setHoverIndex(null);
    }
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', cursor: 'crosshair', display: 'block' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      
      {/* Floating Tooltip matching Image 5 exactly! */}
      {hoverIndex !== null && data[hoverIndex] && (
        <div
          style={{
            position: 'absolute',
            left: `${Math.min(hoverCoords.x + 15, canvasRef.current?.offsetWidth - 170)}px`,
            top: `${Math.max(hoverCoords.y - 110, 10)}px`,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            padding: '0.6rem 0.8rem',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            fontSize: '0.8rem',
            lineHeight: '1.4',
            pointerEvents: 'none',
            zIndex: 10,
            color: '#475569',
            fontFamily: 'sans-serif'
          }}
        >
          <div style={{ fontWeight: '700', marginBottom: '0.3rem', color: '#1e293b' }}>
            Time: {data[hoverIndex].time}
          </div>
          <div><span style={{ fontWeight: '500' }}>Open:</span> {data[hoverIndex].open.toFixed(2)}</div>
          <div><span style={{ fontWeight: '500' }}>High:</span> {data[hoverIndex].high.toFixed(2)}</div>
          <div><span style={{ fontWeight: '500' }}>Low:</span> {data[hoverIndex].low.toFixed(2)}</div>
          <div><span style={{ fontWeight: '500' }}>Close:</span> {data[hoverIndex].close.toFixed(2)}</div>
          <div><span style={{ fontWeight: '500' }}>Vol:</span> {data[hoverIndex].volume}</div>
        </div>
      )}
    </div>
  );
}

export default StockChart;
