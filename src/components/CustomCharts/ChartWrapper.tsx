import { Box } from '@mui/material';
import CustomBarChart from './CustomBarChart';
import CustomPieChart, { type PieDataItem } from './CustomPieChart';
import CustomHeatMap, { type HeatDatum } from './CustomHeatMap';
import { ChartSetting } from '../../constants/queries_chart_info';
import CustomBoxPlot from './CustomBoxPlot';
import CustomScatterChart from './CustomScatterChart';

interface ChartWrapperProps {
  dataset: Record<string, unknown>[];
  chartSetting: ChartSetting;
  question_id: string;
  normalized?: boolean;
  loading: boolean;
  defaultChartType?: 'bar' | 'pie' | 'heatmap' | 'boxplot' | 'scatter';
  availableCharts?: ('bar' | 'pie' | 'heatmap' | 'boxplot' | 'scatter')[];
  isSubChart?: boolean;
  normalizationType?: 'per-year' | 'across-years';
}

const ChartWrapper = ({
  dataset,
  chartSetting,
  question_id,
  normalized = true,
  loading = false,
  defaultChartType = 'bar',
  isSubChart = false,
  normalizationType = 'per-year',
}: ChartWrapperProps) => {
  // The dataset shape depends on defaultChartType (pie/heatmap rows have their own
  // shapes), so those two charts narrow it with an explicit cast.
  return (
    <Box sx={{ width: '100%' }}>
      {defaultChartType === 'pie' ? (
        <CustomPieChart
          dataset={dataset as unknown as PieDataItem[]}
          chartSetting={chartSetting}
          question_id={question_id}
        />
      ) : defaultChartType === 'heatmap' ? (
        <CustomHeatMap
          dataset={dataset as unknown as HeatDatum[]}
          chartSetting={chartSetting}
          question_id={question_id}
        />
      ) : defaultChartType === 'boxplot' ? (
        <CustomBoxPlot
          dataset={dataset}
          chartSetting={chartSetting}
          question_id={question_id}
          loading={loading}
        />
      ) : defaultChartType === 'scatter' ? (
        <CustomScatterChart
          dataset={dataset}
          chartSetting={chartSetting}
          question_id={question_id}
          normalized={normalized}
          loading={loading}
        />
      ) : (
        <CustomBarChart
          dataset={dataset}
          chartSetting={chartSetting}
          question_id={question_id}
          normalized={normalized}
          loading={loading}
          isSubChart={isSubChart}
          normalizationType={normalizationType}
        />
      )}
    </Box>
  );
};

export default ChartWrapper;
