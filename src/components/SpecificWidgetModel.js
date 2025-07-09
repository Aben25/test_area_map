import React, { useState, useEffect } from 'react';
import { useGetWidgetModel } from '@sisense/sdk-ui';
import { WidgetModel } from '../models/WidgetModel';

export const SpecificWidgetModel = ({ dashboardOid, widgetOid }) => {
  const [widgetModelInstance, setWidgetModelInstance] = useState(null);
  const { widget, isLoading, isError, error } = useGetWidgetModel({
    dashboardOid,
    widgetOid,
  });

  useEffect(() => {
    if (widget && !isLoading) {
      // Convert the fetched widget to our WidgetModel instance
      const model = new WidgetModel({
        oid: widget.oid || widgetOid,
        title: widget.title || 'Untitled Widget',
        description: widget.description || widget.desc || 'No description',
        widgetType: widget.type || widget.widgetType || 'chart',
        chartType: widget.subtype || widget.chartType,
        dataSource: widget.datasource?.title || widget.dataSource || 'Unknown',
        dataOptions: widget.metadata?.panels || widget.dataOptions || {},
        styleOptions: widget.style || widget.styleOptions || {},
        filters: widget.filters || [],
        highlights: widget.highlights || [],
        drilldownOptions: widget.drilldownOptions
      });
      
      setWidgetModelInstance(model);
    }
  }, [widget, isLoading, widgetOid]);

  if (isLoading) {
    return <div>Loading widget model...</div>;
  }

  if (isError) {
    return <div>Error loading widget: {error?.message}</div>;
  }

  if (!widget || !widgetModelInstance) {
    return <div>No widget data available</div>;
  }

  return (
    <div className="specific-widget-model">
      <h2>Widget Model for: {widgetModelInstance.title}</h2>
      
      <div className="widget-info">
        <h3>Widget Information</h3>
        <ul>
          <li><strong>OID:</strong> {widgetModelInstance.oid}</li>
          <li><strong>Type:</strong> {widgetModelInstance.widgetType}</li>
          {widgetModelInstance.chartType && (
            <li><strong>Chart Type:</strong> {widgetModelInstance.chartType}</li>
          )}
          <li><strong>Data Source:</strong> {widgetModelInstance.dataSource}</li>
          <li><strong>Description:</strong> {widgetModelInstance.description}</li>
        </ul>
      </div>

      <div className="raw-model">
        <h3>WidgetModel Instance (JSON)</h3>
        <pre>{JSON.stringify(widgetModelInstance.toJSON(), null, 2)}</pre>
      </div>

      <div className="raw-widget">
        <h3>Raw Widget Data from Sisense</h3>
        <pre>{JSON.stringify(widget, null, 2)}</pre>
      </div>

      <div className="usage-example">
        <h3>How to use this WidgetModel</h3>
        <pre>{`
// Import the model
import { WidgetModel } from './models/WidgetModel';

// Create instance from fetched data
const widgetModel = new WidgetModel({
  oid: '${widgetModelInstance.oid}',
  title: '${widgetModelInstance.title}',
  description: '${widgetModelInstance.description}',
  widgetType: '${widgetModelInstance.widgetType}',
  ${widgetModelInstance.chartType ? `chartType: '${widgetModelInstance.chartType}',` : ''}
  dataSource: '${widgetModelInstance.dataSource}',
  dataOptions: ${JSON.stringify(widgetModelInstance.dataOptions, null, 2).split('\n').map((line, i) => i === 0 ? line : '  ' + line).join('\n')},
  styleOptions: ${JSON.stringify(widgetModelInstance.styleOptions, null, 2).split('\n').map((line, i) => i === 0 ? line : '  ' + line).join('\n')}
});

// Use the model
console.log(widgetModel.title);
console.log(widgetModel.toJSON());
        `}</pre>
      </div>
    </div>
  );
};