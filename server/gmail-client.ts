import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-mail',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Gmail not connected');
  }
  return accessToken;
}

export async function getUncachableGmailClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

export async function getGmailLabels() {
  const gmail = await getUncachableGmailClient();
  const response = await gmail.users.labels.list({ userId: 'me' });
  return response.data.labels || [];
}

export async function searchMessages(query: string, maxResults: number = 5) {
  const gmail = await getUncachableGmailClient();
  
  const searchResponse = await gmail.users.messages.list({
    userId: 'me',
    q: query,
    maxResults,
  });

  if (!searchResponse.data.messages) {
    return [];
  }

  const messagePromises = searchResponse.data.messages.map(async (msg) => {
    const details = await gmail.users.messages.get({
      userId: 'me',
      id: msg.id!,
      format: 'metadata',
      metadataHeaders: ['From', 'Subject', 'Date'],
    });

    const headers = details.data.payload?.headers || [];
    const from = headers.find(h => h.name === 'From')?.value || '';
    const subject = headers.find(h => h.name === 'Subject')?.value || '';
    const date = headers.find(h => h.name === 'Date')?.value || '';

    return {
      id: msg.id!,
      from,
      subject,
      snippet: details.data.snippet || '',
      date,
    };
  });

  return Promise.all(messagePromises);
}

export async function countMessages(query: string) {
  const gmail = await getUncachableGmailClient();
  const response = await gmail.users.messages.list({
    userId: 'me',
    q: query,
    maxResults: 1,
  });
  return response.data.resultSizeEstimate || 0;
}
