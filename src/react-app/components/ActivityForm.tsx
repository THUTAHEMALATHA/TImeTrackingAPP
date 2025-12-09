import { useState } from 'react';
import { Plus, Clock } from 'lucide-react';

interface ActivityFormProps {
  selectedDate: string;
  remainingMinutes: number;
  onActivityAdded: () => void;
}

const categories = ['Work', 'Study', 'Sleep', 'Entertainment', 'Exercise', 'Other'] as const;

export default function ActivityForm({ selectedDate, remainingMinutes, onActivityAdded }: ActivityFormProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<typeof categories[number]>('Work');
  const [duration, setDuration] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const durationNum = parseInt(duration);
    if (isNaN(durationNum) || durationNum <= 0) {
      setError('Please enter a valid duration');
      return;
    }

    if (durationNum > remainingMinutes) {
      setError(`Only ${remainingMinutes} minutes remaining for this day`);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity_date: selectedDate,
          title,
          category,
          duration_minutes: durationNum,
        }),
      });

      if (response.ok) {
        setTitle('');
        setDuration('');
        setCategory('Work');
        onActivityAdded();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to add activity');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
          <Plus className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Add Activity</h2>
          <p className="text-sm text-gray-600">Log what you're doing</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Activity Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Morning workout"
            required
            maxLength={100}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as typeof categories[number])}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
            Duration (minutes)
          </label>
          <input
            id="duration"
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="60"
            required
            min="1"
            max={remainingMinutes}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
          <p className="text-xs text-gray-500 mt-1">
            <Clock className="w-3 h-3 inline mr-1" />
            {remainingMinutes} minutes remaining
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || remainingMinutes === 0}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          <Plus className="w-5 h-5" />
          {isSubmitting ? 'Adding...' : 'Add Activity'}
        </button>
      </form>
    </div>
  );
}
