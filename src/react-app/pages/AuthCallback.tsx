import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { Clock } from 'lucide-react';

export default function AuthCallback() {
  const { exchangeCodeForSessionToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuth = async () => {
      try {
        await exchangeCodeForSessionToken();
        navigate('/dashboard');
      } catch (error) {
        console.error('Auth error:', error);
        navigate('/');
      }
    };

    handleAuth();
  }, [exchangeCodeForSessionToken, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="text-center">
        <div className="relative inline-block mb-6">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur-xl opacity-30 animate-pulse"></div>
          <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 p-4 rounded-2xl">
            <Clock className="w-12 h-12 text-white animate-spin" />
          </div>
        </div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Completing sign in...</h2>
        <p className="text-gray-600">You'll be redirected shortly</p>
      </div>
    </div>
  );
}
