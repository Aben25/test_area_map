import { Filter } from '@sisense/sdk-data';

export const WidgetTypes = {
  CHART: 'chart',
  TABLE: 'table',
  PIVOT: 'pivot',
  MAP: 'map',
  INDICATOR: 'indicator',
  TEXT: 'text',
  IMAGE: 'image',
  CUSTOM: 'custom'
};

export const ChartTypes = {
  LINE: 'line',
  AREA: 'area',
  BAR: 'bar',
  COLUMN: 'column',
  PIE: 'pie',
  SCATTER: 'scatter',
  POLAR: 'polar',
  FUNNEL: 'funnel',
  TREEMAP: 'treemap',
  SUNBURST: 'sunburst',
  BOXPLOT: 'boxplot',
  SCATTERMAP: 'scattermap',
  AREAMAP: 'areamap'
};

export class WidgetModel {
  constructor({
    oid,
    title,
    description,
    widgetType,
    dataSource,
    dataOptions,
    styleOptions,
    chartType,
    customWidgetType,
    drilldownOptions,
    filters = [],
    highlights = []
  }) {
    if (!oid || !title || !description || !widgetType || !dataSource || !dataOptions || !styleOptions) {
      throw new Error('Missing required WidgetModel properties');
    }

    this.oid = oid;
    this.title = title;
    this.description = description;
    this.widgetType = widgetType;
    this.dataSource = dataSource;
    this.dataOptions = dataOptions;
    this.styleOptions = styleOptions;
    
    if (chartType) this.chartType = chartType;
    if (customWidgetType) this.customWidgetType = customWidgetType;
    if (drilldownOptions) this.drilldownOptions = drilldownOptions;
    this.filters = filters;
    this.highlights = highlights;
  }

  toJSON() {
    return {
      oid: this.oid,
      title: this.title,
      description: this.description,
      widgetType: this.widgetType,
      dataSource: this.dataSource,
      dataOptions: this.dataOptions,
      styleOptions: this.styleOptions,
      ...(this.chartType && { chartType: this.chartType }),
      ...(this.customWidgetType && { customWidgetType: this.customWidgetType }),
      ...(this.drilldownOptions && { drilldownOptions: this.drilldownOptions }),
      filters: this.filters,
      highlights: this.highlights
    };
  }
}

export const createWidgetModel = (config) => new WidgetModel(config);