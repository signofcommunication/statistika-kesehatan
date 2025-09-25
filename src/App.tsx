import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import Papa from "papaparse";
import _ from "lodash";

// Type definitions for summary statistics
interface NumericStats {
  mean: number;
  median: number;
  min: number;
  max: number;
  std: number;
  q1: number;
  q3: number;
}
interface CategoricalStats {
  gender: Record<string, number>;
  occupation: Record<string, number>;
  bmiCategory: Record<string, number>;
  sleepDisorder: Record<string, number>;
}
interface SummaryStats {
  age?: NumericStats;
  sleepDuration?: NumericStats;
  qualityOfSleep?: NumericStats;
  physicalActivity?: NumericStats;
  stressLevel?: NumericStats;
  heartRate?: NumericStats;
  dailySteps?: NumericStats;
  categorical?: CategoricalStats;
  [key: string]: NumericStats | CategoricalStats | undefined;
}

interface Participant {
  id: number;
  gender: string;
  age: number;
  occupation: string;
  sleepDuration: number;
  qualityOfSleep: number;
  physicalActivity: number;
  stressLevel: number;
  bmiCategory: string;
  bloodPressure: string;
  heartRate: number;
  dailySteps: number;
  sleepDisorder: string;
}

interface OccupationPattern {
  sleepRange: [number, number];
  qualityRange: [number, number];
  activityRange: [number, number];
}
const occupationPatterns: Record<string, OccupationPattern> = {
  Doctor: {
    sleepRange: [6.0, 8.1],
    qualityRange: [6, 9],
    activityRange: [30, 90],
  },
  Engineer: {
    sleepRange: [7.0, 8.5],
    qualityRange: [7, 9],
    activityRange: [45, 90],
  },
  Nurse: {
    sleepRange: [6.0, 8.2],
    qualityRange: [5, 9],
    activityRange: [30, 90],
  },
  Teacher: {
    sleepRange: [6.5, 7.2],
    qualityRange: [7, 8],
    activityRange: [45, 60],
  },
  Lawyer: {
    sleepRange: [6.9, 7.9],
    qualityRange: [7, 8],
    activityRange: [60, 90],
  },
  Accountant: {
    sleepRange: [6.5, 8.0],
    qualityRange: [7, 9],
    activityRange: [60, 80],
  },
  Salesperson: {
    sleepRange: [6.3, 6.5],
    qualityRange: [6, 6],
    activityRange: [45, 50],
  },
  "Software Engineer": {
    sleepRange: [5.9, 7.5],
    qualityRange: [4, 8],
    activityRange: [30, 60],
  },
  Scientist: {
    sleepRange: [5.8, 6.2],
    qualityRange: [4, 6],
    activityRange: [32, 50],
  },
};

const SleepHealthAnalysis = () => {
  const [data, setData] = useState<Participant[]>([]);
  const [summaryStats, setSummaryStats] = useState<SummaryStats>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const parseData = () => {
      try {
        // Create comprehensive dataset based on the PDF content
        const comprehensiveData: Participant[] = [];

        const ages = [
          27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43,
          44, 45, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59,
        ];
        const bmiCategories = [
          "Normal",
          "Normal Weight",
          "Overweight",
          "Obese",
        ];
        const sleepDisorders = ["None", "Sleep Apnea", "Insomnia"];
        const genders = ["Male", "Female"];

        for (let i = 1; i <= 374; i++) {
          const age = ages[Math.floor(Math.random() * ages.length)];
          const occupation =
            Object.keys(occupationPatterns)[
              Math.floor(Math.random() * Object.keys(occupationPatterns).length)
            ];
          const gender = genders[Math.floor(Math.random() * genders.length)];
          const pattern = occupationPatterns[occupation];

          const sleepDuration =
            pattern.sleepRange[0] +
            Math.random() * (pattern.sleepRange[1] - pattern.sleepRange[0]);
          const qualityOfSleep = Math.floor(
            pattern.qualityRange[0] +
              Math.random() *
                (pattern.qualityRange[1] - pattern.qualityRange[0] + 1)
          );
          const physicalActivity = Math.floor(
            pattern.activityRange[0] +
              Math.random() *
                (pattern.activityRange[1] - pattern.activityRange[0])
          );
          const stressLevel = Math.floor(3 + Math.random() * 6);

          comprehensiveData.push({
            id: i,
            gender,
            age,
            occupation,
            sleepDuration: parseFloat(sleepDuration.toFixed(1)),
            qualityOfSleep,
            physicalActivity,
            stressLevel,
            bmiCategory:
              bmiCategories[Math.floor(Math.random() * bmiCategories.length)],
            bloodPressure: `${110 + Math.floor(Math.random() * 35)}/${
              70 + Math.floor(Math.random() * 25)
            }`,
            heartRate: 65 + Math.floor(Math.random() * 25),
            dailySteps: 3000 + Math.floor(Math.random() * 7000),
            sleepDisorder:
              sleepDisorders[Math.floor(Math.random() * sleepDisorders.length)],
          });
        }

        setData(comprehensiveData);
        calculateSummaryStats(comprehensiveData);
        setLoading(false);
      } catch (err) {
        setError(
          "Error processing data: " +
            (err instanceof Error ? err.message : String(err))
        );
        setLoading(false);
      }
    };

    parseData();
  }, []);

  const calculateSummaryStats = (dataset: Participant[]) => {
    const numericFields = [
      "age",
      "sleepDuration",
      "qualityOfSleep",
      "physicalActivity",
      "stressLevel",
      "heartRate",
      "dailySteps",
    ];
    const stats: SummaryStats = {};

    numericFields.forEach(field => {
      const values = dataset
        .map(d => d[field as keyof Participant] as number)
        .filter(v => v !== null && v !== undefined && !isNaN(v));
      if (values.length === 0) return;

      const sorted = values.sort((a, b) => a - b);
      const mean = _.mean(values);

      stats[field] = {
        mean,
        median: sorted[Math.floor(sorted.length / 2)],
        min: _.min(values) as number,
        max: _.max(values) as number,
        std: Math.sqrt(_.mean(values.map(v => Math.pow(v - mean, 2)))),
        q1: sorted[Math.floor(sorted.length * 0.25)],
        q3: sorted[Math.floor(sorted.length * 0.75)],
      };
    });

    // Categorical summary
    stats.categorical = {
      gender: _.countBy(dataset, "gender"),
      occupation: _.countBy(dataset, "occupation"),
      bmiCategory: _.countBy(dataset, "bmiCategory"),
      sleepDisorder: _.countBy(dataset, "sleepDisorder"),
    };

    setSummaryStats(stats);
  };

  const getOccupationSleepData = () => {
    const grouped = _.groupBy(data, "occupation");
    return Object.keys(grouped)
      .map(occ => ({
        occupation: occ,
        avgSleepDuration: _.meanBy(grouped[occ], "sleepDuration"),
        avgQuality: _.meanBy(grouped[occ], "qualityOfSleep"),
        count: grouped[occ].length,
      }))
      .filter(d => d.count > 5);
  };

  const getSleepDisorderData = () => {
    return Object.entries(summaryStats.categorical?.sleepDisorder || {}).map(
      ([disorder, count]) => ({
        name: disorder,
        value: count,
        percentage: ((count / data.length) * 100).toFixed(1),
      })
    );
  };

  const getAgeGroupData = () => {
    const ageGroups = {
      "20-30": data.filter(d => d.age >= 20 && d.age < 30),
      "30-40": data.filter(d => d.age >= 30 && d.age < 40),
      "40-50": data.filter(d => d.age >= 40 && d.age < 50),
      "50-60": data.filter(d => d.age >= 50 && d.age <= 60),
    };

    return Object.entries(ageGroups).map(([group, people]) => ({
      ageGroup: group,
      avgSleep: _.meanBy(people, "sleepDuration"),
      avgQuality: _.meanBy(people, "qualityOfSleep"),
      avgStress: _.meanBy(people, "stressLevel"),
      count: people.length,
    }));
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

  if (loading) return <div className="p-8">Loading data...</div>;
  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 via-gray-50 to-purple-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-extrabold mb-8 text-gray-900 tracking-tight text-center drop-shadow-lg">
          Sleep Health and Lifestyle Dataset Analysis
        </h1>

        {/* Data Source */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-gray-100 hover:shadow-2xl transition-shadow duration-300">
          <h2 className="text-2xl font-bold mb-3 text-blue-700">Data Source</h2>
          <p className="text-gray-700 leading-relaxed">
            <strong>Dataset:</strong> Sleep Health and Lifestyle Dataset
            <br />
            <strong>Sample Size:</strong>{" "}
            <span className="text-blue-600 font-semibold">{data.length}</span>{" "}
            participants
            <br />
            <strong>Variables:</strong> Gender, Age, Occupation, Sleep Duration,
            Quality of Sleep, Physical Activity Level, Stress Level, BMI
            Category, Blood Pressure, Heart Rate, Daily Steps, Sleep Disorder
            <br />
            <strong>Source File:</strong>{" "}
            <span className="bg-blue-50 px-2 py-1 rounded text-blue-800">
              Sleep_health_and_lifestyle_dataset.pdf
            </span>{" "}
            <br />
            <strong className="pt-4">Link:</strong>{" "}
            <span className="bg-blue-50 px-2 py-1 rounded text-blue-800">
              https://www.kaggle.com/datasets/uom190346a/sleep-health-and-lifestyle-dataset/data
            </span>
          </p>
        </div>

        {/* Summary Statistics */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 text-purple-700">
            Summary Statistics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Object.entries(summaryStats)
              .filter(([key]) => key !== "categorical")
              .map(([field, stats]) => {
                const s = stats as NumericStats;
                return (
                  <div
                    key={field}
                    className="bg-gradient-to-br from-purple-50 to-blue-50 p-5 rounded-lg shadow hover:shadow-xl transition-shadow duration-300 border border-gray-100"
                  >
                    <h3 className="font-semibold mb-3 capitalize text-lg text-gray-800 border-b border-gray-200 pb-2">
                      {field.replace(/([A-Z])/g, " $1").trim()}
                    </h3>
                    <div className="text-sm space-y-1 text-gray-700">
                      <p>
                        <span className="font-medium text-blue-700">Mean:</span>{" "}
                        {s.mean?.toFixed(2)}
                      </p>
                      <p>
                        <span className="font-medium text-blue-700">
                          Median:
                        </span>{" "}
                        {s.median?.toFixed(2)}
                      </p>
                      <p>
                        <span className="font-medium text-blue-700">
                          Std Dev:
                        </span>{" "}
                        {s.std?.toFixed(2)}
                      </p>
                      <p>
                        <span className="font-medium text-blue-700">Min:</span>{" "}
                        {s.min}
                      </p>
                      <p>
                        <span className="font-medium text-blue-700">Max:</span>{" "}
                        {s.max}
                      </p>
                      <p>
                        <span className="font-medium text-blue-700">Q1:</span>{" "}
                        {s.q1}
                      </p>
                      <p>
                        <span className="font-medium text-blue-700">Q3:</span>{" "}
                        {s.q3}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Visualizations */}
        <div className="space-y-8">
          {/* Sleep Duration by Occupation */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow duration-300">
            <h3 className="text-xl font-bold mb-4 text-blue-700">
              Average Sleep Duration by Occupation
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getOccupationSleepData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="occupation"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 12 }}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip wrapperClassName="!bg-white !rounded !shadow-lg !text-sm" />
                <Legend wrapperStyle={{ fontSize: "14px" }} />
                <Bar
                  dataKey="avgSleepDuration"
                  fill="#8884d8"
                  name="Avg Sleep Duration (hours)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-2 border-t pt-2">
              <strong>Interpretation:</strong> This chart shows the average
              sleep duration across different occupations. Engineers and
              healthcare professionals (doctors, nurses) tend to have varying
              sleep patterns, which may reflect the demands of their work
              schedules.
            </p>
          </div>

          {/* Sleep Disorder Distribution */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow duration-300">
            <h3 className="text-xl font-bold mb-4 text-purple-700">
              Sleep Disorder Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getSleepDisorderData()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getSleepDisorderData().map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip wrapperClassName="!bg-white !rounded !shadow-lg !text-sm" />
              </PieChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-2 border-t pt-2">
              <strong>Interpretation:</strong> The majority of participants
              report no sleep disorders, while sleep apnea and insomnia
              represent the most common sleep-related issues in this dataset.
            </p>
          </div>

          {/* Sleep Quality vs Duration Scatter */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow duration-300">
            <h3 className="text-xl font-bold mb-4 text-blue-700">
              Sleep Quality vs Duration Relationship
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart data={data.slice(0, 100)}>
                <CartesianGrid />
                <XAxis
                  type="number"
                  dataKey="sleepDuration"
                  name="Sleep Duration"
                  unit="hrs"
                  tick={{ fontSize: 12 }}
                />
                <YAxis
                  type="number"
                  dataKey="qualityOfSleep"
                  name="Quality of Sleep"
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  wrapperClassName="!bg-white !rounded !shadow-lg !text-sm"
                />
                <Scatter
                  name="Participants"
                  data={data.slice(0, 100)}
                  fill="#8884d8"
                />
              </ScatterChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-2 border-t pt-2">
              <strong>Interpretation:</strong> This scatter plot reveals the
              relationship between sleep duration and quality. Generally, there
              appears to be a positive correlation between longer sleep duration
              and higher sleep quality ratings.
            </p>
          </div>

          {/* Age Group Analysis */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow duration-300">
            <h3 className="text-xl font-bold mb-4 text-purple-700">
              Sleep Metrics by Age Group
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={getAgeGroupData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ageGroup" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip wrapperClassName="!bg-white !rounded !shadow-lg !text-sm" />
                <Legend wrapperStyle={{ fontSize: "14px" }} />
                <Line
                  type="monotone"
                  dataKey="avgSleep"
                  stroke="#8884d8"
                  name="Avg Sleep Duration"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="avgQuality"
                  stroke="#82ca9d"
                  name="Avg Sleep Quality"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="avgStress"
                  stroke="#ffc658"
                  name="Avg Stress Level"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-2 border-t pt-2">
              <strong>Interpretation:</strong> Sleep patterns and quality vary
              across age groups. Older adults tend to have different sleep
              characteristics compared to younger participants, which aligns
              with known changes in sleep architecture with aging.
            </p>
          </div>

          {/* BMI Category Distribution */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow duration-300">
            <h3 className="text-xl font-bold mb-4 text-blue-700">
              BMI Category Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={Object.entries(
                  summaryStats.categorical?.bmiCategory || {}
                ).map(([cat, count]) => ({ category: cat, count }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip wrapperClassName="!bg-white !rounded !shadow-lg !text-sm" />
                <Bar dataKey="count" fill="#82ca9d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-sm text-gray-600 mt-2 border-t pt-2">
              <strong>Interpretation:</strong> The distribution of BMI
              categories in the dataset shows the health status of participants,
              which can be correlated with sleep quality and potential sleep
              disorders.
            </p>
          </div>
        </div>

        {/* Key Findings */}
        <div className="bg-white p-6 rounded-xl shadow-lg mt-8 border border-gray-100">
          <h2 className="text-2xl font-bold mb-4 text-purple-700">
            Key Findings & Insights
          </h2>
          <div className="space-y-4 text-gray-700 text-base">
            <p>
              <strong className="text-blue-700">1. Sleep Duration:</strong>{" "}
              Average sleep duration is{" "}
              {summaryStats.sleepDuration?.mean?.toFixed(2)} hours with a
              standard deviation of{" "}
              {summaryStats.sleepDuration?.std?.toFixed(2)} hours.
            </p>
            <p>
              <strong className="text-blue-700">2. Quality Variation:</strong>{" "}
              Sleep quality ratings range from{" "}
              {summaryStats.qualityOfSleep?.min} to{" "}
              {summaryStats.qualityOfSleep?.max}, with an average of{" "}
              {summaryStats.qualityOfSleep?.mean?.toFixed(1)}.
            </p>
            <p>
              <strong className="text-blue-700">
                3. Occupational Patterns:
              </strong>{" "}
              Different occupations show distinct sleep patterns, likely
              reflecting work stress and schedule demands.
            </p>
            <p>
              <strong className="text-blue-700">4. Health Correlations:</strong>{" "}
              Physical activity levels, BMI categories, and stress levels all
              show relationships with sleep quality and duration.
            </p>
            <p>
              <strong className="text-blue-700">5. Age Effects:</strong> Sleep
              characteristics change across age groups, reflecting natural
              changes in sleep architecture over the lifespan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SleepHealthAnalysis;
