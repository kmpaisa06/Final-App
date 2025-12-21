# Location Permission Testing Guide 🧪

## Problem: Custom alert shows first instead of system dialog

## To Test Fresh (Clear Previous Permissions):

### Option 1: Clear App Data (iOS Simulator)
```bash
# Reset iOS Simulator
xcrun simctl privacy booted reset all com.anonymous.HeartHubAppp

# Or reset entire simulator
Device → Erase All Content and Settings
```

### Option 2: Clear AsyncStorage Session
Add this temporary code in dashboard.tsx useEffect:
```typescript
useEffect(() => {
  // TEMPORARY: Clear location session for testing
  AsyncStorage.removeItem('locationAskedThisSession');
  
  loadUserAndProfiles();
  requestLocationPermission();
}, []);
```

### Option 3: Uninstall and Reinstall App
1. Long press app icon
2. Delete app
3. Run `npx expo start` again
4. Scan QR code

### Option 4: Physical Device (iPhone/Android)
**iPhone:**
Settings → HeartHub → Location → Never → Open App

**Android:**
Settings → Apps → HeartHub → Permissions → Location → Deny → Open App

## Expected Flow After Fresh Start:
1. ✅ Dashboard opens
2. ✅ System dialog appears first (3 options: While Using, Only This Time, Don't Allow)
3. ✅ If "While Using" selected → Custom "Turn On Location" alert appears
4. ✅ If "Turn On" clicked → Location fetches

## Current Code is CORRECT - Just Need Fresh Test!

The issue is that once you've already granted/denied permission, 
the system won't show the dialog again unless you reset it.
