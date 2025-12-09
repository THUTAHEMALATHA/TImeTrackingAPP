import { useState } from 'react';
import { Edit2, Trash2, BarChart3, Clock, Loader2 } from 'lucide-react';
import { Activity } from '@/shared/types';

interface ActivityListProps {
  activities: Activity[];
  isLoading: boolean;
  totalMinutes: number;
  remainingMinutes: number;
  onActivityUpdated: () => void;
  onActivityDeleted: () => void;
  onAnalyze: () => void;
}

const categoryColors: Record<string, string> = {
  Work: 'bg-blue-100 text-blue-700 border-blue-200',
  Study: 'bg-green-100 text-green-700 border-green-200',
  Sleep: 'bg-purple-100 text-purple-700 border-purple-200',
  Entertainment: 'bg-pink-100 text-pink-700 border-pink-200',
  Exercise: 'bg-orange-100 text-orange-700 border-orange-200',
  Other: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function ActivityList({
  activities,
  isLoading,
  totalMinutes,
  remainingMinutes,
  onActivityUpdated,
  onActivityDeleted,
  onAnalyze,
}: ActivityListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const startEdit = (activity: Activity) => {
    setEditingId(activity.id);
    setEditTitle(activity.title);
    setEditCategory(activity.category);
    setEditDuration(activity.duration_minutes.toString());
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditCategory('');
    setEditDuration('');
  };

  const saveEdit = async (id: number) => {
    try {
      const response = await fetch(`/api/activities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          category: editCategory,
          duration_minutes: parseInt(editDuration),
        }),
      });

      if (response.ok) {
        cancelEdit();
        onActivityUpdated();
      }
    } catch (err) {
      console.error('Failed to update activity:', err);
    }
  };

  const deleteActivity = async (id: number) => {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/activities/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onActivityDeleted();
      }
    } catch (err) {
      console.error('Failed to delete activity:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Activities</h2>
            <p className="text-sm text-gray-600">
              {hours}h {minutes}m used • {remainingMinutes} min left
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-600 mb-2">No activities yet</p>
          <p className="text-sm text-gray-500">Start logging your day!</p>
        </div>
      ) : (
        <>
          <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-indigo-200 transition-all"
              >
                {editingId === activity.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        {Object.keys(categoryColors).map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={editDuration}
                        onChange={(e) => setEditDuration(e.target.value)}
                        min="1"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveEdit(activity.id)}
                        className="flex-1 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 mb-1 truncate">{activity.title}</h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${
                            categoryColors[activity.category]
                          }`}
                        >
                          {activity.category}
                        </span>
                        <span className="text-sm text-gray-600">
                          {activity.duration_minutes} min
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(activity)}
                        className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteActivity(activity.id)}
                        disabled={deletingId === activity.id}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete"
                      >
                        {deletingId === activity.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={onAnalyze}
            disabled={totalMinutes === 0 || totalMinutes > 1440}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            <BarChart3 className="w-5 h-5" />
            View Analytics
          </button>
        </>
      )}
    </div>
  );
}
