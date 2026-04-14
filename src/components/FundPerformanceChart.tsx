import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Box, Text } from '@chakra-ui/react';

interface ChartDataPoint {
  month: string;
  hushhFundA: number;
  sp500: number;
}

// Placeholder data for the last 12 months
const placeholderData: ChartDataPoint[] = [
  { month: 'May 2025', hushhFundA: 100, sp500: 100 },
  { month: 'Jun 2025', hushhFundA: 103, sp500: 101 },
  { month: 'Jul 2025', hushhFundA: 107, sp500: 103 },
  { month: 'Aug 2025', hushhFundA: 105, sp500: 102 },
  { month: 'Sep 2025', hushhFundA: 112, sp500: 104 },
  { month: 'Oct 2025', hushhFundA: 118, sp500: 106 },
  { month: 'Nov 2025', hushhFundA: 121, sp500: 108 },
  { month: 'Dec 2025', hushhFundA: 125, sp500: 110 },
  { month: 'Jan 2026', hushhFundA: 130, sp500: 109 },
  { month: 'Feb 2026', hushhFundA: 135, sp500: 111 },
  { month: 'Mar 2026', hushhFundA: 140, sp500: 113 },
  { month: 'Apr 2026', hushhFundA: 145, sp500: 115 },
];

const FundPerformanceChart: React.FC = () => {
  return (
    <Box w="100%" maxW="600px" mx="auto" px={4} py={6}>
      <Text
        fontSize="lg"
        fontWeight="semibold"
        mb={4}
        textAlign="center"
        fontFamily="'Playfair Display', serif"
      >
        Fund Performance (Last 12 Months)
      </Text>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={placeholderData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#6B7280' }}
            tickLine={{ stroke: '#E5E7EB' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#6B7280' }}
            tickLine={{ stroke: '#E5E7EB' }}
            domain={['auto', 'auto']}
            tickFormatter={(value) => `${value}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              fontSize: '12px',
            }}
            formatter={(value: number) => [`${value}`, '']}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
          />
          <Line
            type="monotone"
            dataKey="hushhFundA"
            name="Hushh Fund A"
            stroke="#2F80ED"
            strokeWidth={2}
            dot={{ r: 3, fill: '#2F80ED' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="sp500"
            name="S&P 500"
            stroke="#10B981"
            strokeWidth={2}
            dot={{ r: 3, fill: '#10B981' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
      <Text
        fontSize="xs"
        color="gray.400"
        textAlign="center"
        mt={4}
        fontStyle="italic"
      >
        Past performance is not indicative of future results.
      </Text>
    </Box>
  );
};

export default FundPerformanceChart;
