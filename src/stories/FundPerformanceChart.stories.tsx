import type { Meta, StoryObj } from '@storybook/react';
import FundPerformanceChart from '../components/FundPerformanceChart';

const meta: Meta<typeof FundPerformanceChart> = {
  title: 'Charts/FundPerformanceChart',
  component: FundPerformanceChart,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Displays Hushh Fund A performance vs S&P 500 benchmark over 12 months.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof FundPerformanceChart>;

export const Default: Story = {};