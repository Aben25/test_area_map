import {
  useGetWidgetModel,
} from '@sisense/sdk-ui';
import { D3USMapFixed } from './components/D3USMapFixed';
import { extractDataFromWidget, formatDataForMap } from './utils/widgetDataTransformer';

function App() {
  const { widget } = useGetWidgetModel({
    dashboardOid: '669034b0ad43a1003306ef5c',
    widgetOid: '686d8547099a11833ea61c2d',
  });
  
  // Extract and format data for the custom map
  const rawData = widget ? extractDataFromWidget(widget) : [];
  const mapData = widget ? formatDataForMap(widget, rawData) : null;
  
  return (
    <div className="App">
      {widget && mapData ? (
        <D3USMapFixed 
          widgetData={widget} 
          mapData={mapData}
          width={800}
          height={500}
        />
      ) : (
        <div>Loading map data...</div>
      )}
    </div>
  );
}

export default App;