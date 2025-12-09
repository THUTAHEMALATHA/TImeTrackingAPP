import { ArrowLeft, Clock, Activity as ActivityIcon, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Activity } from '@/shared/types';
import { format } from 'date-fns';

interface AnalyticsProps {
  activities: Activity[];
  selectedDate: string;
  onBack: () => void;
}

const COLORS: Record<string, string> = {
  Work: '#3b82f6',
  Study: '#10b981',
  Sleep: '#8b5cf6',
  Entertainment: '#ec4899',
  Exercise: '#f97316',
  Other: '#6b7280',
};

export default function Analytics({ activities, selectedDate, onBack }: AnalyticsProps) {
  if (activities.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 border border-indigo-100">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Activities
        </button>

        <div className="text-center py-16">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ActivityIcon className="w-10 h-10 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-3">No data available</h2>
          <p className="text-gray-600 mb-6">
            No activities logged for {format(new Date(selectedDate), 'MMMM d, yyyy')}.
            <br />
            Start logging your day now!
          </p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
          >
            Go to Add Activities
          </button>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalMinutes = activities.reduce((sum, a) => sum + a.duration_minutes, 0);
  const categoryStats = activities.reduce((acc, activity) => {
    const category = activity.category;
    if (!acc[category]) {
      acc[category] = { name: category, value: 0, count: 0 };
    }
    acc[category].value += activity.duration_minutes;
    acc[category].count += 1;
    return acc;
  }, {} as Record<string, { name: string; value: number; count: number }>);

  const pieData = Object.values(categoryStats);
  const barData = activities.map(a => ({
    name: a.title.length > 20 ? a.title.substring(0, 20) + '...' : a.title,
    minutes: a.duration_minutes,
    category: a.category,
  }));

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return (
    <div className="space-y-6 animate-fade-in">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Activities
      </button>

      <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Analytics for {format(new Date(selectedDate), 'MMMM d, yyyy')}
        </h2>
        <p className="text-gray-600 mb-6">Insights into how you spent your day</p>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-6 border border-indigo-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-700">Total Time</h3>
            </div>
            <p className="text-3xl font-bold text-indigo-900">
              {hours}h {minutes}m
            </p>
            <p className="text-sm text-indigo-700 mt-1">{totalMinutes} minutes logged</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                <ActivityIcon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-700">Activities</h3>
            </div>
            <p className="text-3xl font-bold text-purple-900">{activities.length}</p>
            <p className="text-sm text-purple-700 mt-1">
              {Object.keys(categoryStats).length} categories
            </p>
          </div>

          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-6 border border-pink-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-gray-700">Top Category</h3>
            </div>
            <p className="text-3xl font-bold text-pink-900">
              {pieData.sort((a, b) => b.value - a.value)[0]?.name || '-'}
            </p>
            <p className="text-sm text-pink-700 mt-1">
              {Math.floor(pieData.sort((a, b) => b.value - a.value)[0]?.value / 60 || 0)}h{' '}
              {(pieData.sort((a, b) => b.value - a.value)[0]?.value || 0) % 60}m spent
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Time by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value} min`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Duration by Activity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} fontSize={12} />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value} min`} />
                <Bar dataKey="minutes" fill="#8b5cf6" radius={[8, 8, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.category]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Category Breakdown</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.values(categoryStats).map((cat) => (
              <div
                key={cat.name}
                className="bg-white rounded-lg p-4 border-2 hover:shadow-md transition-shadow"
                style={{ borderColor: COLORS[cat.name] + '40' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-800">{cat.name}</span>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[cat.name] }}
                  ></div>
                </div>
                <p className="text-2xl font-bold" style={{ color: COLORS[cat.name] }}>
                  {Math.floor(cat.value / 60)}h {cat.value % 60}m
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {cat.count} {cat.count === 1 ? 'activity' : 'activities'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
