"use client";

import { format } from "date-fns";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const PerformanceChart = ({ assessments }) => {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (assessments && assessments.length > 0) {
      // Sort assessments by date first
      const sortedAssessments = [...assessments].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );

      const formattedData = sortedAssessments.map((assessment, index) => ({
        date: format(new Date(assessment.createdAt), "MMM dd"),
        score: Math.round(Number(assessment.quizScore) || 0),
        fullDate: assessment.createdAt,
        index: index + 1,
      }));

      console.log("Chart Data:", formattedData); // Debug log

      setChartData(formattedData);
    }
  }, [assessments]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="gradient-title text-3xl md:text-4xl">
          Performance Trend
        </CardTitle>
        <CardDescription>Your quiz scores over time</CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No quiz data available. Take some quizzes to see your performance
            trend.
          </div>
        ) : (
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  tickLine={{ stroke: "#9ca3af" }}
                  axisLine={{ stroke: "#9ca3af" }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  tickLine={{ stroke: "#9ca3af" }}
                  axisLine={{ stroke: "#9ca3af" }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-background p-2  border rounded-lg shadow-md">
                          <p className="text-sm font-medium">
                            Score: {payload[0].value}%
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {payload[0].payload.date}
                          </p>
                        </div>
                      );
                    }
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="white"
                  strokeWidth={3}
                  dot={{
                    r: 6,
                    fill: "white",
                    stroke: "#9ca3af",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 8,
                    fill: "white",
                    stroke: "#6b7280",
                    strokeWidth: 3,
                  }}
                  connectNulls={true}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PerformanceChart;
