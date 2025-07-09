import React, { useMemo } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from 'react-simple-maps';
import { scaleSequential } from 'd3-scale';
import { interpolateRgb } from 'd3-interpolate';

// US states topojson data URL
const geoUrl = 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json';

// State abbreviation to full name mapping
const stateAbbreviationMap = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
  KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi',
  MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
  NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina',
  ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
  RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee',
  TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington',
  WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', DC: 'District of Columbia'
};

// State abbreviation to ID mapping for topojson
const stateIdMap = {
  AL: '01', AK: '02', AZ: '04', AR: '05', CA: '06', CO: '08', CT: '09',
  DE: '10', FL: '12', GA: '13', HI: '15', ID: '16', IL: '17', IN: '18',
  IA: '19', KS: '20', KY: '21', LA: '22', ME: '23', MD: '24', MA: '25',
  MI: '26', MN: '27', MS: '28', MO: '29', MT: '30', NE: '31', NV: '32',
  NH: '33', NJ: '34', NM: '35', NY: '36', NC: '37', ND: '38', OH: '39',
  OK: '40', OR: '41', PA: '42', RI: '44', SC: '45', SD: '46', TN: '47',
  TX: '48', UT: '49', VT: '50', VA: '51', WA: '53', WV: '54', WI: '55',
  WY: '56', DC: '11'
};

export const USMap = ({ widgetData, mapData, width = 800, height = 500 }) => {
  const { processedData, colorScale, minValue, maxValue, title } = useMemo(() => {
    if (!widgetData || !mapData || !mapData.data || mapData.data.length === 0) {
      return { processedData: new Map(), colorScale: null, minValue: 0, maxValue: 0, title: '' };
    }

    // Process the data from the formatted map data
    const dataMap = new Map();
    let min = Infinity;
    let max = -Infinity;
    
    mapData.data.forEach(item => {
      dataMap.set(item.state, item.value);
      min = Math.min(min, item.value);
      max = Math.max(max, item.value);
    });

    // Create color scale based on widget model style options
    const colorConfig = mapData.colorConfig;
    const minColor = colorConfig?.minColor || '#737373';
    const maxColor = colorConfig?.maxColor || '#00a5b8';
    
    const colorScale = scaleSequential()
      .domain([min, max])
      .interpolator(interpolateRgb(minColor, maxColor));

    return {
      processedData: dataMap,
      colorScale,
      minValue: min,
      maxValue: max,
      title: mapData.title || 'Area Map'
    };
  }, [widgetData, mapData]);

  const handleGeographyClick = (geography) => {
    const stateId = geography.id;
    const stateAbbr = Object.keys(stateIdMap).find(key => stateIdMap[key] === stateId);
    const stateName = stateAbbreviationMap[stateAbbr];
    const value = processedData.get(stateAbbr);
    
    console.log(`Clicked on ${stateName} (${stateAbbr}): ${value || 'No data'}`);
  };

  return (
    <div className="us-map-container">
      <ComposableMap
        projection="geoAlbersUsa"
        projectionConfig={{
          scale: 1000,
        }}
        width={width}
        height={height}
      >
        <ZoomableGroup center={[0, 0]} zoom={1}>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const stateId = geo.id;
                const stateAbbr = Object.keys(stateIdMap).find(key => stateIdMap[key] === stateId);
                const value = processedData.get(stateAbbr);
                
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={value ? colorScale(value) : '#E5E5E5'}
                    stroke="#FFFFFF"
                    strokeWidth={0.5}
                    style={{
                      default: {
                        outline: 'none',
                      },
                      hover: {
                        outline: 'none',
                        filter: 'brightness(0.9)',
                        cursor: 'pointer',
                      },
                      pressed: {
                        outline: 'none',
                        filter: 'brightness(0.8)',
                      },
                    }}
                    onClick={() => handleGeographyClick(geo)}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
      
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
            backgroundColor: colorScale ? colorScale(minValue) : '#737373',
            marginRight: '5px'
          }}></div>
          <span style={{ marginRight: '10px' }}>{minValue}</span>
          <div style={{
            width: '100px',
            height: '10px',
            background: colorScale ? 
              `linear-gradient(to right, ${colorScale(minValue)}, ${colorScale(maxValue)})` : 
              'linear-gradient(to right, #737373, #00a5b8)',
            marginRight: '10px'
          }}></div>
          <span style={{ marginRight: '5px' }}>{maxValue}</span>
          <div style={{
            width: '20px',
            height: '20px',
            backgroundColor: colorScale ? colorScale(maxValue) : '#00a5b8',
            marginLeft: '5px'
          }}></div>
        </div>
      </div>
    </div>
  );
}; 