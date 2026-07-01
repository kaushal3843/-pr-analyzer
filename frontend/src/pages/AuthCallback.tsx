import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/redux';
import { setToken } from '../features/auth/authSlice';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const AuthCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      // Save token inside Redux store & localStorage
      dispatch(setToken(token));
      toast.success('Successfully authenticated with GitHub!');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error('Authentication failed: No token received.');
      navigate('/', { replace: true });
    }
  }, [searchParams, dispatch, navigate]);

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="text-center z-10 space-y-4">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto" />
        <h2 className="text-xl font-semibold text-white tracking-wide">Authenticating with GitHub...</h2>
        <p className="text-slate-400 text-sm">Please wait while we complete the secure handshake.</p>
      </div>
    </div>
  );
};

export default AuthCallback;
