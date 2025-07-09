// Transform Sisense widget model data into format suitable for USMap component
export const transformWidgetDataForMap = (widgetData) => {
  if (!widgetData || !widgetData.dataOptions) {
    return null;
  }

  const { geo, color } = widgetData.dataOptions;
  
  // Extract geographic dimension (state_abbr in your case)
  const geoDimension = geo?.[0]?.column;
  
  // Extract color measure (Total projects in your case)
  const colorMeasure = color?.[0]?.column;
  
  // Extract color configuration
  const colorConfig = color?.[0]?.color;
  
  // Extract style options
  const styleOptions = widgetData.styleOptions || {};
  
  return {
    geoDimension,
    colorMeasure,
    colorConfig,
    styleOptions,
    title: widgetData.title || 'Area Map',
    description: widgetData.description || ''
  };
};

// Mock data extractor - in a real implementation, this would fetch data from your data source
export const extractDataFromWidget = (widgetData) => {
  const transformed = transformWidgetDataForMap(widgetData);
  
  if (!transformed) {
    return [];
  }
  
  // For demonstration, return mock data that matches your widget structure
  // In a real implementation, you would query your data source using the transformed widget info
  return [
    { state_abbr: 'CA', total_projects: 1500 },
    { state_abbr: 'TX', total_projects: 1200 },
    { state_abbr: 'NY', total_projects: 1100 },
    { state_abbr: 'FL', total_projects: 900 },
    { state_abbr: 'PA', total_projects: 800 },
    { state_abbr: 'IL', total_projects: 700 },
    { state_abbr: 'OH', total_projects: 650 },
    { state_abbr: 'GA', total_projects: 600 },
    { state_abbr: 'NC', total_projects: 550 },
    { state_abbr: 'MI', total_projects: 500 },
    { state_abbr: 'WA', total_projects: 450 },
    { state_abbr: 'AZ', total_projects: 400 },
    { state_abbr: 'MA', total_projects: 380 },
    { state_abbr: 'VA', total_projects: 350 },
    { state_abbr: 'NJ', total_projects: 320 },
    { state_abbr: 'CO', total_projects: 300 },
    { state_abbr: 'MD', total_projects: 280 },
    { state_abbr: 'OR', total_projects: 250 },
    { state_abbr: 'CT', total_projects: 220 },
    { state_abbr: 'MN', total_projects: 200 },
    { state_abbr: 'AL', total_projects: 180 },
    { state_abbr: 'LA', total_projects: 160 },
    { state_abbr: 'SC', total_projects: 140 },
    { state_abbr: 'KY', total_projects: 120 },
    { state_abbr: 'TN', total_projects: 100 },
    { state_abbr: 'WI', total_projects: 95 },
    { state_abbr: 'IA', total_projects: 90 },
    { state_abbr: 'KS', total_projects: 85 },
    { state_abbr: 'AR', total_projects: 80 },
    { state_abbr: 'MS', total_projects: 75 },
    { state_abbr: 'NV', total_projects: 70 },
    { state_abbr: 'NM', total_projects: 65 },
    { state_abbr: 'UT', total_projects: 60 },
    { state_abbr: 'NE', total_projects: 55 },
    { state_abbr: 'WV', total_projects: 50 },
    { state_abbr: 'ID', total_projects: 45 },
    { state_abbr: 'HI', total_projects: 40 },
    { state_abbr: 'ME', total_projects: 35 },
    { state_abbr: 'NH', total_projects: 30 },
    { state_abbr: 'RI', total_projects: 25 },
    { state_abbr: 'MT', total_projects: 20 },
    { state_abbr: 'DE', total_projects: 15 },
    { state_abbr: 'SD', total_projects: 12 },
    { state_abbr: 'ND', total_projects: 10 },
    { state_abbr: 'AK', total_projects: 8 },
    { state_abbr: 'VT', total_projects: 5 },
    { state_abbr: 'WY', total_projects: 3 },
    { state_abbr: 'DC', total_projects: 25 }
  ];
};

// Function to format data for the USMap component
export const formatDataForMap = (widgetData, rawData) => {
  const transformed = transformWidgetDataForMap(widgetData);
  
  if (!transformed || !rawData) {
    return { data: [], colorConfig: null };
  }
  
  // Format the data for the map component
  const formattedData = rawData.map(item => ({
    state: item.state_abbr,
    value: item.total_projects
  }));
  
  return {
    data: formattedData,
    colorConfig: transformed.colorConfig,
    title: transformed.title,
    description: transformed.description
  };
}; 