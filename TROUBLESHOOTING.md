# Privy Authentication Troubleshooting Guide

## Current Issue: "Failed to send verification code"

### Debug Steps:

1. **Check Console Logs**
   - Open your development console
   - Look for these debug messages:
     - `Privy App ID: cmfbak55f007ojm0chhjkwef5`
     - `SignInPage - Available functions: { sendCode: "function", loginWithCode: "function" }`
     - `Attempting to send code to: [email]`

2. **Verify Privy Configuration**
   - Your Privy App ID is configured: `cmfbak55f007ojm0chhjkwef5`
   - Check if email authentication is enabled in your Privy dashboard

3. **Common Issues & Solutions**

   **Issue: sendCode is undefined**
   - Solution: Privy provider not properly initialized
   - Check: Console should show `sendCode: "function"`

   **Issue: Network/API errors**
   - Solution: Check internet connection
   - Check: Privy service status

   **Issue: Email not configured in Privy**
   - Solution: Enable email authentication in Privy dashboard
   - Go to: https://console.privy.io/ → Your App → Authentication → Email

   **Issue: Invalid email format**
   - Solution: App now validates email format before sending

### Next Steps:

1. **Test with a valid email** (e.g., your own email)
2. **Check the console logs** for specific error messages
3. **Verify Privy dashboard settings** for email authentication
4. **Try with a different email** if the first one fails

### Privy Dashboard Checklist:

- [ ] Email authentication is enabled
- [ ] App ID matches: `cmfbak55f007ojm0chhjkwef5`
- [ ] Email service is configured
- [ ] No rate limiting is active

### If Still Failing:

The error message will now show the specific reason for failure. Common reasons:
- "Email authentication not enabled"
- "Invalid email format"
- "Rate limit exceeded"
- "Network error"
- "Privy service unavailable"
