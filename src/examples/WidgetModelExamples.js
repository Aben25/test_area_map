import { WidgetModel, WidgetTypes, ChartTypes } from '../models/WidgetModel';
import { Filter } from '@sisense/sdk-data';

export const lineChartWidget = new WidgetModel({
  oid: 'widget-001',
  title: 'Sales Over Time',
  description: 'Monthly sales performance tracking',
  widgetType: WidgetTypes.CHART,
  chartType: ChartTypes.LINE,
  dataSource: 'Sample ECommerce',
  dataOptions: {
    category: [{
      name: 'Date',
      type: 'datetime'
    }],
    value: [{
      name: 'Revenue',
      aggregation: 'sum'
    }],
    breakBy: []
  },
  styleOptions: {
    legend: { enabled: true },
    xAxis: { title: { enabled: true, text: 'Date' }},
    yAxis: { title: { enabled: true, text: 'Revenue ($)' }},
    seriesLabels: { enabled: false }
  }
});

export const barChartWidget = new WidgetModel({
  oid: 'widget-002',
  title: 'Product Categories Performance',
  description: 'Revenue by product category',
  widgetType: WidgetTypes.CHART,
  chartType: ChartTypes.BAR,
  dataSource: 'Sample ECommerce',
  dataOptions: {
    category: [{
      name: 'Category',
      type: 'string'
    }],
    value: [{
      name: 'Revenue',
      aggregation: 'sum'
    }],
    breakBy: []
  },
  styleOptions: {
    legend: { enabled: false },
    dataLabels: { enabled: true },
    xAxis: { gridLines: true },
    yAxis: { gridLines: true }
  }
});

export const pivotTableWidget = new WidgetModel({
  oid: 'widget-003',
  title: 'Sales Summary by Region',
  description: 'Detailed sales breakdown by region and product',
  widgetType: WidgetTypes.PIVOT,
  dataSource: 'Sample ECommerce',
  dataOptions: {
    rows: [
      { name: 'Region', type: 'string' },
      { name: 'Country', type: 'string' }
    ],
    columns: [
      { name: 'Product Category', type: 'string' }
    ],
    values: [
      { name: 'Revenue', aggregation: 'sum' },
      { name: 'Quantity', aggregation: 'sum' }
    ]
  },
  styleOptions: {
    rowsGrandTotal: true,
    columnsGrandTotal: true,
    alternatingRowColors: true
  }
});

export const indicatorWidget = new WidgetModel({
  oid: 'widget-004',
  title: 'Total Revenue',
  description: 'Current period total revenue',
  widgetType: WidgetTypes.INDICATOR,
  dataSource: 'Sample ECommerce',
  dataOptions: {
    value: [{
      name: 'Revenue',
      aggregation: 'sum'
    }],
    secondary: [{
      name: 'Revenue',
      aggregation: 'sum',
      filter: {
        attribute: 'Date',
        operator: 'last',
        count: 1,
        period: 'months'
      }
    }]
  },
  styleOptions: {
    indicatorType: 'numeric',
    numericFormat: {
      name: 'Currency',
      decimalScale: 2,
      symbol: '$',
      symbolPosition: 'before'
    },
    comparison: {
      enabled: true,
      type: 'percentage'
    }
  }
});

export const areaMapWidget = new WidgetModel({
  oid: 'widget-005',
  title: 'Sales by Region Map',
  description: 'Geographic distribution of sales',
  widgetType: WidgetTypes.MAP,
  chartType: ChartTypes.AREAMAP,
  dataSource: 'Sample ECommerce',
  dataOptions: {
    geo: [{
      name: 'Country',
      type: 'country'
    }],
    color: [{
      name: 'Revenue',
      aggregation: 'sum'
    }]
  },
  styleOptions: {
    mapType: 'world',
    colorScheme: 'blues',
    showLabels: true,
    legend: {
      enabled: true,
      position: 'bottom'
    }
  }
});

export const customWidget = new WidgetModel({
  oid: 'widget-006',
  title: 'Custom Analytics Widget',
  description: 'Custom widget implementation',
  widgetType: WidgetTypes.CUSTOM,
  customWidgetType: 'advanced-analytics',
  dataSource: 'Sample ECommerce',
  dataOptions: {
    customQuery: {
      dimensions: ['Date', 'Product'],
      measures: ['Revenue', 'Quantity'],
      filters: []
    }
  },
  styleOptions: {
    customTheme: 'dark',
    layout: 'grid',
    interactive: true
  }
});

export const widgetWithFilters = new WidgetModel({
  oid: 'widget-007',
  title: 'Filtered Sales Chart',
  description: 'Sales with region and date filters',
  widgetType: WidgetTypes.CHART,
  chartType: ChartTypes.COLUMN,
  dataSource: 'Sample ECommerce',
  dataOptions: {
    category: [{
      name: 'Month',
      type: 'datetime'
    }],
    value: [{
      name: 'Revenue',
      aggregation: 'sum'
    }],
    breakBy: [{
      name: 'Region',
      type: 'string'
    }]
  },
  styleOptions: {
    stacking: 'normal',
    legend: { enabled: true }
  },
  filters: [
    {
      attribute: 'Region',
      operator: 'in',
      values: ['North America', 'Europe']
    },
    {
      attribute: 'Date',
      operator: 'between',
      from: new Date('2023-01-01'),
      to: new Date('2023-12-31')
    }
  ],
  highlights: [
    {
      attribute: 'Revenue',
      operator: 'top',
      count: 5
    }
  ]
});

export const widgetWithDrilldown = new WidgetModel({
  oid: 'widget-008',
  title: 'Hierarchical Sales Analysis',
  description: 'Sales with drill-down capabilities',
  widgetType: WidgetTypes.CHART,
  chartType: ChartTypes.PIE,
  dataSource: 'Sample ECommerce',
  dataOptions: {
    category: [{
      name: 'Category',
      type: 'string'
    }],
    value: [{
      name: 'Revenue',
      aggregation: 'sum'
    }]
  },
  styleOptions: {
    pieType: 'donut',
    legend: { enabled: true }
  },
  drilldownOptions: {
    enabled: true,
    breadcrumbs: true,
    drilldownDimensions: [
      { name: 'Category', type: 'string' },
      { name: 'SubCategory', type: 'string' },
      { name: 'Product', type: 'string' }
    ]
  }
});

export const getAllWidgetExamples = () => [
  lineChartWidget,
  barChartWidget,
  pivotTableWidget,
  indicatorWidget,
  areaMapWidget,
  customWidget,
  widgetWithFilters,
  widgetWithDrilldown
];