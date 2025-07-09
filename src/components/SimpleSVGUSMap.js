import React, { useMemo } from 'react';

// Simple US map using SVG paths for demonstration
// This is a simplified version that doesn't require external dependencies
export const SimpleSVGUSMap = ({ widgetData, mapData, width = 800, height = 500 }) => {
  const { processedData, minValue, maxValue } = useMemo(() => {
    if (!mapData || !mapData.data || mapData.data.length === 0) {
      return { processedData: new Map(), minValue: 0, maxValue: 0 };
    }

    const dataMap = new Map();
    let min = Infinity;
    let max = -Infinity;
    
    mapData.data.forEach(item => {
      dataMap.set(item.state, item.value);
      min = Math.min(min, item.value);
      max = Math.max(max, item.value);
    });

    return {
      processedData: dataMap,
      minValue: min,
      maxValue: max
    };
  }, [mapData]);

  // Simple color interpolation function
  const interpolateColor = (value, min, max) => {
    const colorConfig = mapData?.colorConfig;
    const minColor = colorConfig?.minColor || '#737373';
    const maxColor = colorConfig?.maxColor || '#00a5b8';
    
    // Simple linear interpolation
    const ratio = (value - min) / (max - min);
    const minRgb = hexToRgb(minColor);
    const maxRgb = hexToRgb(maxColor);
    
    const r = Math.round(minRgb.r + ratio * (maxRgb.r - minRgb.r));
    const g = Math.round(minRgb.g + ratio * (maxRgb.g - minRgb.g));
    const b = Math.round(minRgb.b + ratio * (maxRgb.b - minRgb.b));
    
    return `rgb(${r}, ${g}, ${b})`;
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  };

  const getStateColor = (stateCode) => {
    const value = processedData.get(stateCode);
    return value ? interpolateColor(value, minValue, maxValue) : '#E5E5E5';
  };

  const handleStateClick = (stateCode, stateName) => {
    const value = processedData.get(stateCode);
    console.log(`Clicked on ${stateName} (${stateCode}): ${value || 'No data'}`);
  };

  // Sample state data with simplified SVG rectangles (representing states)
  const stateData = [
    { code: 'CA', name: 'California', x: 50, y: 200, width: 60, height: 80 },
    { code: 'TX', name: 'Texas', x: 300, y: 280, width: 80, height: 60 },
    { code: 'NY', name: 'New York', x: 550, y: 120, width: 40, height: 30 },
    { code: 'FL', name: 'Florida', x: 520, y: 320, width: 50, height: 40 },
    { code: 'PA', name: 'Pennsylvania', x: 520, y: 140, width: 45, height: 25 },
    { code: 'IL', name: 'Illinois', x: 400, y: 180, width: 35, height: 45 },
    { code: 'OH', name: 'Ohio', x: 460, y: 160, width: 40, height: 35 },
    { code: 'GA', name: 'Georgia', x: 480, y: 260, width: 40, height: 50 },
    { code: 'NC', name: 'North Carolina', x: 500, y: 240, width: 50, height: 25 },
    { code: 'MI', name: 'Michigan', x: 440, y: 120, width: 35, height: 40 },
    { code: 'WA', name: 'Washington', x: 80, y: 50, width: 50, height: 30 },
    { code: 'AZ', name: 'Arizona', x: 150, y: 250, width: 45, height: 40 },
    { code: 'MA', name: 'Massachusetts', x: 580, y: 110, width: 25, height: 15 },
    { code: 'VA', name: 'Virginia', x: 510, y: 200, width: 45, height: 25 },
    { code: 'NJ', name: 'New Jersey', x: 570, y: 150, width: 20, height: 30 },
    { code: 'CO', name: 'Colorado', x: 250, y: 200, width: 45, height: 45 },
    { code: 'MD', name: 'Maryland', x: 540, y: 180, width: 30, height: 15 },
    { code: 'OR', name: 'Oregon', x: 80, y: 100, width: 45, height: 40 },
    { code: 'CT', name: 'Connecticut', x: 590, y: 130, width: 20, height: 15 },
    { code: 'MN', name: 'Minnesota', x: 350, y: 100, width: 40, height: 50 }
  ];

  return (
    <div className="simple-svg-us-map">
      <h3>{mapData?.title || 'US Area Map'}</h3>
      
      <svg width={width} height={height} style={{ border: '1px solid #ccc' }}>
        {/* Background */}
        <rect width={width} height={height} fill="#f8f9fa" />
        
        {/* States */}
        {stateData.map((state) => (
          <g key={state.code}>
            <rect
              x={state.x}
              y={state.y}
              width={state.width}
              height={state.height}
              fill={getStateColor(state.code)}
              stroke="#ffffff"
              strokeWidth="2"
              style={{
                cursor: 'pointer',
                transition: 'opacity 0.3s ease'
              }}
              onClick={() => handleStateClick(state.code, state.name)}
              onMouseEnter={(e) => {
                e.target.style.opacity = '0.8';
              }}
              onMouseLeave={(e) => {
                e.target.style.opacity = '1';
              }}
            />
            <text
              x={state.x + state.width / 2}
              y={state.y + state.height / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10"
              fill="#333"
              pointerEvents="none"
            >
              {state.code}
            </text>
          </g>
        ))}
        
        {/* Title */}
        <text
          x={width / 2}
          y={30}
          textAnchor="middle"
          fontSize="16"
          fontWeight="bold"
          fill="#333"
        >
          {mapData?.title || 'US Area Map'} - Total Projects by State
        </text>
      </svg>
      
      {/* Legend */}
      <div className="map-legend" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        marginTop: '20px' 
      }}>
        <div style={{ marginRight: '10px' }}>
          <strong>Total Projects:</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{
            width: '20px',
            height: '20px',
            backgroundColor: interpolateColor(minValue, minValue, maxValue),
            marginRight: '5px',
            border: '1px solid #ccc'
          }}></div>
          <span style={{ marginRight: '10px' }}>{minValue}</span>
          <div style={{
            width: '100px',
            height: '10px',
            background: `linear-gradient(to right, ${interpolateColor(minValue, minValue, maxValue)}, ${interpolateColor(maxValue, minValue, maxValue)})`,
            marginRight: '10px',
            border: '1px solid #ccc'
          }}></div>
          <span style={{ marginRight: '5px' }}>{maxValue}</span>
          <div style={{
            width: '20px',
            height: '20px',
            backgroundColor: interpolateColor(maxValue, minValue, maxValue),
            marginLeft: '5px',
            border: '1px solid #ccc'
          }}></div>
        </div>
      </div>
      
      {/* Data Table */}
      <div style={{ marginTop: '20px', maxHeight: '200px', overflow: 'auto' }}>
        <h4>State Data:</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ccc', padding: '8px' }}>State</th>
              <th style={{ border: '1px solid #ccc', padding: '8px' }}>Total Projects</th>
              <th style={{ border: '1px solid #ccc', padding: '8px' }}>Color</th>
            </tr>
          </thead>
          <tbody>
            {mapData?.data?.map((item) => (
              <tr key={item.state}>
                <td style={{ border: '1px solid #ccc', padding: '8px' }}>{item.state}</td>
                <td style={{ border: '1px solid #ccc', padding: '8px' }}>{item.value}</td>
                <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: getStateColor(item.state),
                    border: '1px solid #ccc'
                  }}></div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}; 