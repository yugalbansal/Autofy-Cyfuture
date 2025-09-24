import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('Reddit OAuth function called:', req.method, req.url);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');

    console.log('OAuth params:', { hasCode: !!code, state, error });

    if (error) {
      throw new Error(`Reddit OAuth error: ${error}`);
    }

    if (!code) {
      throw new Error('No authorization code received');
    }

    // Get environment variables
    const clientId = Deno.env.get('REDDIT_CLIENT_ID');
    const clientSecret = Deno.env.get('REDDIT_CLIENT_SECRET');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    console.log('Environment check:', {
      hasClientId: !!clientId,
      hasClientSecret: !!clientSecret,
      hasSupabaseUrl: !!supabaseUrl,
      hasServiceKey: !!supabaseServiceKey
    });

    if (!clientId || !clientSecret || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing required environment variables');
    }

    const redirectUri = `https://pmvzgrlufqgbxgpkaqke.supabase.co/functions/v1/reddit-oauth`;

    // Extract user_id from state parameter
    let userId;
    try {
      console.log('Raw state parameter:', state);
      
      if (!state) {
        throw new Error('No state parameter provided');
      }
      
      const decodedState = atob(state);
      console.log('Decoded state string:', decodedState);
      
      const stateData = JSON.parse(decodedState);
      console.log('Parsed state data:', stateData);
      
      userId = stateData.userId;
      console.log('Extracted user ID:', userId);
      
      if (!userId) {
        throw new Error('userId not found in state data');
      }
      
    } catch (parseError) {
      console.error('Error parsing state parameter:', parseError);
      throw new Error(`Invalid state parameter - missing user information: ${parseError.message}`);
    }

    // Exchange code for access token
    console.log('Exchanging code for token...');
    const tokenResponse = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'AutoFlow:v1.0.0 (by /u/autoflow-app)',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json();
    console.log('Token response:', { 
      success: tokenResponse.ok, 
      status: tokenResponse.status,
      hasToken: !!tokenData.access_token 
    });

    if (!tokenResponse.ok) {
      console.error('Token error details:', tokenData);
      throw new Error(`Token exchange failed: ${tokenData.error_description || tokenData.error}`);
    }

    // Get user info
    console.log('Fetching user info...');
    const userResponse = await fetch('https://oauth.reddit.com/api/v1/me', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'User-Agent': 'AutoFlow:v1.0.0 (by /u/autoflow-app)',
      },
    });

    const userData = await userResponse.json();
    console.log('User response:', { 
      success: userResponse.ok, 
      username: userData.name 
    });

    if (!userResponse.ok) {
      throw new Error('Failed to get user data');
    }

    // Create Supabase client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Prepare integration data
    const integrationData = {
      user_id: userId,
      service_name: 'reddit',
      credentials: {
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
        expires_at: tokenData.expires_in ? 
          new Date(Date.now() + tokenData.expires_in * 1000).toISOString() : 
          null,
        service_user_id: userData.id,
        service_username: userData.name,
        service_data: {
          has_verified_email: userData.has_verified_email || false,
          created_utc: userData.created_utc,
          link_karma: userData.link_karma || 0,
          comment_karma: userData.comment_karma || 0,
        },
        connected_at: new Date().toISOString(),
      },
      connected_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log('Saving integration to database...');
    console.log('Integration data:', integrationData);

    // Save to database using service role (bypasses RLS)
    const { data, error: dbError } = await supabase
      .from('integrations')
      .upsert(integrationData, {
        onConflict: 'user_id,service_name'
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      throw new Error(`Failed to save integration: ${dbError.message}`);
    }

    console.log('Integration saved successfully:', data);

    // Determine frontend URL
    let frontendUrl = 'http://localhost:5173';
    
    const envFrontendUrl = Deno.env.get('FRONTEND_URL');
    if (envFrontendUrl) {
      frontendUrl = envFrontendUrl;
    } else {
      const isProduction = Deno.env.get('DENO_DEPLOYMENT_ID');
      if (isProduction) {
        frontendUrl = 'https://autofy-g1.netlify.app';
      }
    }

    console.log('Redirecting to:', frontendUrl);

    // Redirect with only success message and username (no sensitive data)
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        Location: `${frontendUrl}/integrations?reddit=success&username=${encodeURIComponent(userData.name)}`,
      },
    });

  } catch (error) {
    console.error('Reddit OAuth Error:', error);

    let frontendUrl = 'http://localhost:5173';
    
    const envFrontendUrl = Deno.env.get('FRONTEND_URL');
    if (envFrontendUrl) {
      frontendUrl = envFrontendUrl;
    } else {
      const isProduction = Deno.env.get('DENO_DEPLOYMENT_ID');
      if (isProduction) {
        frontendUrl = 'https://autofy-g1.netlify.app';
      }
    }

    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        Location: `${frontendUrl}/integrations?reddit=error&message=${encodeURIComponent(error.message)}`,
      },
    });
  }
});