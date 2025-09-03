import { Fyers } from 'fyers-api-v3';

if (!process.env.FYERS_APP_ID || !process.env.FYERS_SECRET_KEY || !process.env.FYERS_REDIRECT_URI) {
  throw new Error('Fyers API credentials are not set in the environment variables.');
}

export const fyers = new Fyers();

fyers.setAppId(process.env.FYERS_APP_ID);
fyers.setRedirectUrl(process.env.FYERS_REDIRECT_URI);
fyers.setAccessToken(process.env.FYERS_ACCESS_TOKEN || '');

// You will need to implement the logic to get the access token
// For example, by redirecting the user to the Fyers login page
// and handling the callback.
//
// const authcode = 'YOUR_AUTH_CODE'; // Get this from the fyers callback
// fyers.generate_access_token(authcode, process.env.FYERS_SECRET_KEY).then((response) => {
//   console.log(response);
//   fyers.setAccessToken(response.access_token);
// });

export default fyers;
