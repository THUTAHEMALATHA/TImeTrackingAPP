import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { format } from 'date-fns';
import DashboardHeader from '@/react-app/components/DashboardHeader';
import ActivityForm from '@/react-app/components/ActivityForm';
import ActivityList from '@/react-app/components/ActivityList';
import Analytics from '@/react-app/components/Analytics';
import { Activity } from '@/shared/types';

export default function Dashboard() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/');
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (user) {
      loadActivities();
    }
  }, [selectedDate, user]);

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/activities?date=${selectedDate}`);
      if (response.ok) {
        const data = await response.json();
        setActivities(data);
      }
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalMinutes = activities.reduce((sum, activity) => sum + activity.duration_minutes, 0);
  const remainingMinutes = 1440 - totalMinutes;

  if (isPending || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <DashboardHeader
        user={user}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {!showAnalytics ? (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Activity Form */}
            <div>
              <ActivityForm
                selectedDate={selectedDate}
                remainingMinutes={remainingMinutes}
                onActivityAdded={loadActivities}
              />
            </div>

            {/* Activity List */}
            <div>
              <ActivityList
                activities={activities}
                isLoading={isLoading}
                totalMinutes={totalMinutes}
                remainingMinutes={remainingMinutes}
                onActivityUpdated={loadActivities}
                onActivityDeleted={loadActivities}
                onAnalyze={() => setShowAnalytics(true)}
              />
            </div>
          </div>
        ) : (
          <Analytics
            activities={activities}
            selectedDate={selectedDate}
            onBack={() => setShowAnalytics(false)}
          />
        )}
      </div>
    </div>
  );
}
