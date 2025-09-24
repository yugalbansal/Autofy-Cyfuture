import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface RedditIntegrationProps {
  onConnect?: () => void;
}

const RedditIntegration: React.FC<RedditIntegrationProps> = ({ onConnect }) => {
  const { user } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [integration, setIntegration] = useState<any>(null);

  useEffect(() => {
    if (user) {
      checkConnection();
    }
    handleOAuthCallback();
  }, [user]);

  const checkConnection = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .eq('user_id', user.id)
        .eq('service_name', 'reddit')
        .single();

      if (data && !error) {
        setIsConnected(true);
        setIntegration(data);
        console.log('Reddit integration found:', data);
      }
    } catch (error) {
      console.log('No Reddit integration found for user');
    }
  };

  const handleOAuthCallback = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const redditStatus = urlParams.get('reddit');
    const data = urlParams.get('data');

    if (redditStatus === 'success' && data) {
      console.log('Reddit OAuth success callback received');
      setIsConnecting(true); // Show loading state
      
      try {
        const integrationData = JSON.parse(decodeURIComponent(data));
        console.log('Reddit integration data:', integrationData);
        
        // Wait for user to be available, then save
        if (user) {
          saveIntegration(integrationData);
        } else {
          // If user not ready yet, wait a bit and try again
          setTimeout(() => {
            if (user) {
              saveIntegration(integrationData);
            } else {
              console.error('User not available after OAuth callback');
              setIsConnecting(false);
              alert('Please refresh the page and try again');
            }
          }, 1000);
        }
        
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (error) {
        console.error('Error parsing Reddit integration data:', error);
        setIsConnecting(false);
        alert('Error processing Reddit connection data');
      }
    } else if (redditStatus === 'error') {
      setIsConnecting(false);
      const message = urlParams.get('message');
      console.error('Reddit OAuth error:', message);
      alert(`Reddit connection failed: ${message}`);
      
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  };

  const saveIntegration = async (integrationData: any) => {
    if (!user) {
      console.error('No user found when trying to save Reddit integration');
      alert('Please log in and try again');
      setIsConnecting(false);
      return;
    }

    try {
      console.log('Saving Reddit integration for user:', user.id);
      
      const { data, error } = await supabase
        .from('integrations')
        .upsert({
          ...integrationData,
          user_id: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,service_name'
        })
        .select()
        .single();

      if (error) {
        console.error('Database error saving Reddit integration:', error);
        throw error;
      }

      console.log('Reddit integration saved successfully:', data);
      setIsConnected(true);
      setIsConnecting(false);
      setIntegration(data);
      onConnect?.();
      
      alert('Reddit connected successfully!');
    } catch (error) {
      console.error('Error saving Reddit integration:', error);
      alert(`Failed to save Reddit integration: ${error.message}`);
      setIsConnecting(false);
    }
  };

  const handleConnect = async () => {
    if (!user) {
      alert('Please log in first');
      return;
    }

    setIsConnecting(true);
    
    const clientId = import.meta.env.VITE_REDDIT_CLIENT_ID;
    if (!clientId) {
      alert('Reddit client ID not configured');
      setIsConnecting(false);
      return;
    }

    const redirectUri = `https://pmvzgrlufqgbxgpkaqke.supabase.co/functions/v1/reddit-oauth`;
    const scope = 'identity submit read vote';
    const state = Math.random().toString(36).substring(7);
    
    const authUrl = `https://www.reddit.com/api/v1/authorize?` +
      `client_id=${clientId}&` +
      `response_type=code&` +
      `state=${state}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `duration=permanent&` +
      `scope=${scope}`;
    
    console.log('Redirecting to Reddit OAuth...');
    console.log('Auth URL:', authUrl);
    
    // Redirect to Reddit
    window.location.href = authUrl;
  };

  const handleDisconnect = async () => {
    if (!user || !integration) return;

    if (confirm('Are you sure you want to disconnect Reddit?')) {
      try {
        const { error } = await supabase
          .from('integrations')
          .delete()
          .eq('id', integration.id);

        if (error) {
          throw error;
        }

        setIsConnected(false);
        setIntegration(null);
        alert('Reddit disconnected successfully!');
      } catch (error) {
        console.error('Error disconnecting Reddit:', error);
        alert('Failed to disconnect Reddit');
      }
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 hover:border-blue-500/50 hover:scale-105 transition-all duration-300 group cursor-pointer">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <span className="text-white font-bold text-xl">r/</span>
        </div>
        {isConnected && (
          <div className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-medium">
            Connected
          </div>
        )}
      </div>
      
      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
        Reddit
      </h3>
      <p className="text-gray-400 text-sm mb-4 line-clamp-2">
        {isConnected 
          ? `Connected as u/${integration?.service_username}` 
          : 'Monitor subreddits, create posts, comment and vote automatically'
        }
      </p>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-1">
          <span className="text-yellow-400">⭐</span>
          <span className="text-sm text-gray-300">78%</span>
        </div>
        <span className="text-sm text-gray-400">52 automations</span>
      </div>
      
      <button
        onClick={isConnected ? handleDisconnect : handleConnect}
        disabled={isConnecting}
        className={`w-full py-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed ${
          isConnected
            ? 'bg-red-600 text-white hover:bg-red-700'
            : isConnecting
              ? 'bg-gray-600 text-white'
              : 'bg-gradient-to-r from-blue-500 to-violet-500 text-white hover:scale-105'
        }`}
      >
        {isConnecting ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Connecting...</span>
          </>
        ) : isConnected ? (
          <span>Disconnect</span>
        ) : (
          <span>Connect</span>
        )}
      </button>
    </div>
  );
};

export default RedditIntegration;