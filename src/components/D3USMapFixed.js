import React, { useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';

export const D3USMapFixed = ({ widgetData, mapData, width = 800, height = 500 }) => {
  const svgRef = useRef();
  const tooltipRef = useRef();
  const [mapLoaded, setMapLoaded] = React.useState(false);

  const { processedData, colorScale, minValue, maxValue } = useMemo(() => {
    if (!mapData || !mapData.data || mapData.data.length === 0) {
      return { processedData: new Map(), colorScale: null, minValue: 0, maxValue: 0 };
    }

    const dataMap = new Map();
    let min = Infinity;
    let max = -Infinity;
    
    mapData.data.forEach(item => {
      dataMap.set(item.state, item.value);
      min = Math.min(min, item.value);
      max = Math.max(max, item.value);
    });

    // Create color scale using D3 - exactly like Sisense
    const colorConfig = mapData.colorConfig;
    const minColor = colorConfig?.minColor || '#737373';
    const maxColor = colorConfig?.maxColor || '#00a5b8';
    
    const colorScale = d3.scaleSequential()
      .domain([min, max])
      .interpolator(d3.interpolateRgb(minColor, maxColor));

    return {
      processedData: dataMap,
      colorScale,
      minValue: min,
      maxValue: max
    };
  }, [mapData]);

  useEffect(() => {
    if (!processedData.size || !colorScale) return;

    const svg = d3.select(svgRef.current);
    const tooltip = d3.select(tooltipRef.current);

    // Clear previous content
    svg.selectAll("*").remove();

    // Create background
    svg.append("rect")
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "#f8f9fa");

    // Set up projection and path generator
    const projection = d3.geoAlbersUsa()
      .scale(1000)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    // Add loading message
    const loadingText = svg.append("text")
      .attr("x", width / 2)
      .attr("y", height / 2)
      .attr("text-anchor", "middle")
      .attr("font-size", "16px")
      .attr("fill", "#666")
      .text("Loading US map data...");

    // Try multiple topojson sources
    const topojsonSources = [
      'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json',
      'https://unpkg.com/us-atlas@3/states-10m.json',
      'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson'
    ];

    const loadTopojson = async (sources) => {
      for (const source of sources) {
        try {
          console.log(`Trying to load from: ${source}`);
          const data = await d3.json(source);
          console.log('Loaded data:', data);
          return data;
        } catch (error) {
          console.warn(`Failed to load from ${source}:`, error);
        }
      }
      throw new Error('All topojson sources failed');
    };

    // Load US topojson data
    loadTopojson(topojsonSources)
      .then(us => {
        console.log('US topojson data loaded successfully:', us);
        setMapLoaded(true);
        
        // Remove loading message
        loadingText.remove();
        
        if (!us || !us.objects) {
          throw new Error('Invalid topojson data structure');
        }

        // Handle different data structures
        let statesData;
        if (us.objects.states) {
          statesData = us.objects.states;
        } else if (us.objects.collection) {
          statesData = us.objects.collection;
        } else {
          throw new Error('Cannot find states data in topojson');
        }

        const states = topojson.feature(us, statesData);
        console.log('US states features:', states);

        // Create states
        svg.selectAll("path")
          .data(states.features)
          .enter()
          .append("path")
          .attr("d", path)
          .attr("fill", d => {
            const stateId = d.id;
            const stateAbbr = getStateAbbr(stateId);
            const value = processedData.get(stateAbbr);
            console.log(`State ${stateAbbr}: ${value}`);
            return value ? colorScale(value) : '#E5E5E5';
          })
          .attr("stroke", "#ffffff")
          .attr("stroke-width", 0.5)
          .attr("cursor", "pointer")
          .style("transition", "all 0.3s ease")
          .on("mouseover", function(event, d) {
            // Hover effect - exactly like Sisense
            d3.select(this)
              .attr("stroke-width", 2)
              .attr("stroke", "#333")
              .style("filter", "brightness(0.9)");

            // Show tooltip
            const stateId = d.id;
            const stateAbbr = getStateAbbr(stateId);
            const stateName = getStateName(stateAbbr);
            const value = processedData.get(stateAbbr);
            
            tooltip.transition()
              .duration(200)
              .style("opacity", 1);
            
            tooltip.html(`
              <strong>${stateName}</strong><br/>
              Total Projects: ${value ? value.toLocaleString() : 'No data'}
            `)
              .style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 28) + "px");
          })
          .on("mouseout", function() {
            // Reset hover effect
            d3.select(this)
              .attr("stroke-width", 0.5)
              .attr("stroke", "#ffffff")
              .style("filter", "none");

            // Hide tooltip
            tooltip.transition()
              .duration(500)
              .style("opacity", 0);
          })
          .on("click", function(event, d) {
            const stateId = d.id;
            const stateAbbr = getStateAbbr(stateId);
            const stateName = getStateName(stateAbbr);
            const value = processedData.get(stateAbbr);
            
            console.log(`Clicked on ${stateName} (${stateAbbr}): ${value || 'No data'}`);
            
            // Optional: Dispatch custom event for parent component
            const customEvent = new CustomEvent('stateClicked', {
              detail: { stateAbbr, stateName, value }
            });
            window.dispatchEvent(customEvent);
          });

        // Add state labels (optional)
        svg.selectAll("text.state-label")
          .data(states.features)
          .enter()
          .append("text")
          .attr("class", "state-label")
          .attr("x", d => path.centroid(d)[0])
          .attr("y", d => path.centroid(d)[1])
          .attr("text-anchor", "middle")
          .attr("dominant-baseline", "middle")
          .attr("font-size", "10px")
          .attr("font-weight", "bold")
          .attr("fill", "#333")
          .attr("pointer-events", "none")
          .text(d => {
            const stateId = d.id;
            const stateAbbr = getStateAbbr(stateId);
            const value = processedData.get(stateAbbr);
            return value ? stateAbbr : ''; // Only show abbreviation if there's data
          });

        // Add title
        svg.append("text")
          .attr("x", width / 2)
          .attr("y", 30)
          .attr("text-anchor", "middle")
          .attr("font-size", "16px")
          .attr("font-weight", "bold")
          .attr("fill", "#333")
          .text(`${mapData?.title || 'US Area Map'} - Total Projects by State`);

        // Add legend
        const legendWidth = 200;
        const legendHeight = 20;
        const legendX = width - legendWidth - 20;
        const legendY = height - 60;

        // Create gradient for legend
        const gradient = svg.append("defs")
          .append("linearGradient")
          .attr("id", "legend-gradient")
          .attr("x1", "0%")
          .attr("x2", "100%")
          .attr("y1", "0%")
          .attr("y2", "0%");

        gradient.append("stop")
          .attr("offset", "0%")
          .attr("stop-color", colorScale(minValue));

        gradient.append("stop")
          .attr("offset", "100%")
          .attr("stop-color", colorScale(maxValue));

        // Legend rectangle
        svg.append("rect")
          .attr("x", legendX)
          .attr("y", legendY)
          .attr("width", legendWidth)
          .attr("height", legendHeight)
          .attr("fill", "url(#legend-gradient)")
          .attr("stroke", "#ccc")
          .attr("stroke-width", 1);

        // Legend labels
        svg.append("text")
          .attr("x", legendX)
          .attr("y", legendY - 5)
          .attr("font-size", "12px")
          .attr("text-anchor", "start")
          .attr("fill", "#333")
          .text(minValue.toLocaleString());

        svg.append("text")
          .attr("x", legendX + legendWidth)
          .attr("y", legendY - 5)
          .attr("font-size", "12px")
          .attr("text-anchor", "end")
          .attr("fill", "#333")
          .text(maxValue.toLocaleString());

        svg.append("text")
          .attr("x", legendX + legendWidth / 2)
          .attr("y", legendY - 20)
          .attr("font-size", "12px")
          .attr("text-anchor", "middle")
          .attr("font-weight", "bold")
          .attr("fill", "#333")
          .text("Total Projects");
      })
      .catch(error => {
        console.error('Error loading US topojson data:', error);
        
        // Remove loading message
        loadingText.remove();
        
        // Show error message on the map
        svg.append("text")
          .attr("x", width / 2)
          .attr("y", height / 2)
          .attr("text-anchor", "middle")
          .attr("font-size", "16px")
          .attr("fill", "#ff0000")
          .text("Error loading US map data");
          
        svg.append("text")
          .attr("x", width / 2)
          .attr("y", height / 2 + 25)
          .attr("text-anchor", "middle")
          .attr("font-size", "14px")
          .attr("fill", "#666")
          .text("Please check your internet connection");
      });

  }, [processedData, colorScale, width, height, mapData, minValue, maxValue]);

  // Helper functions
  const getStateAbbr = (stateId) => {
    const stateIdMap = {
      '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR', '06': 'CA', '08': 'CO', '09': 'CT',
      '10': 'DE', '11': 'DC', '12': 'FL', '13': 'GA', '15': 'HI', '16': 'ID', '17': 'IL',
      '18': 'IN', '19': 'IA', '20': 'KS', '21': 'KY', '22': 'LA', '23': 'ME', '24': 'MD',
      '25': 'MA', '26': 'MI', '27': 'MN', '28': 'MS', '29': 'MO', '30': 'MT', '31': 'NE',
      '32': 'NV', '33': 'NH', '34': 'NJ', '35': 'NM', '36': 'NY', '37': 'NC', '38': 'ND',
      '39': 'OH', '40': 'OK', '41': 'OR', '42': 'PA', '44': 'RI', '45': 'SC', '46': 'SD',
      '47': 'TN', '48': 'TX', '49': 'UT', '50': 'VT', '51': 'VA', '53': 'WA', '54': 'WV',
      '55': 'WI', '56': 'WY'
    };
    return stateIdMap[stateId];
  };

  const getStateName = (stateAbbr) => {
    const stateNames = {
      'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas', 'CA': 'California',
      'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware', 'DC': 'District of Columbia',
      'FL': 'Florida', 'GA': 'Georgia', 'HI': 'Hawaii', 'ID': 'Idaho', 'IL': 'Illinois',
      'IN': 'Indiana', 'IA': 'Iowa', 'KS': 'Kansas', 'KY': 'Kentucky', 'LA': 'Louisiana',
      'ME': 'Maine', 'MD': 'Maryland', 'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota',
      'MS': 'Mississippi', 'MO': 'Missouri', 'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada',
      'NH': 'New Hampshire', 'NJ': 'New Jersey', 'NM': 'New Mexico', 'NY': 'New York',
      'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio', 'OK': 'Oklahoma', 'OR': 'Oregon',
      'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina', 'SD': 'South Dakota',
      'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah', 'VT': 'Vermont', 'VA': 'Virginia',
      'WA': 'Washington', 'WV': 'West Virginia', 'WI': 'Wisconsin', 'WY': 'Wyoming'
    };
    return stateNames[stateAbbr] || stateAbbr;
  };

  return (
    <div className="d3-us-map-container">
      <div style={{ position: 'relative' }}>
        <svg
          ref={svgRef}
          width={width}
          height={height}
          style={{ 
            border: '1px solid #ccc',
            borderRadius: '8px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
          }}
        />
        
        {/* Tooltip */}
        <div
          ref={tooltipRef}
          style={{
            position: 'absolute',
            opacity: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '12px',
            pointerEvents: 'none',
            zIndex: 1000,
            transition: 'opacity 0.3s ease'
          }}
        />
      </div>
    </div>
  );
}; 