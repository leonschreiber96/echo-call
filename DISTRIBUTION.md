# EchoCall - Distribution Guide

## Quick Setup for Testing on Multiple Machines

### Files to Distribute

1. **EchoCall App**: 
   - `dist/mac/EchoCall.app` (for direct use)
   - OR `dist/EchoCall-0.1.0.dmg` (installer)
   - OR `dist/EchoCall-0.1.0-mac.zip` (portable)

2. **Signaling Server Files** (run on ONE machine only):
   - `start-signaling-server.sh`
   - `src/signaling-server.ts` (or `dist/signaling-server.js`)
   - `package.json` and `node_modules/`

---

## Step-by-Step Instructions

### Machine 1 (Server + Participant)

1. **Run the Signaling Server**:
   ```bash
   ./start-signaling-server.sh
   ```
   
2. **Note the IP address** shown in the terminal (e.g., `192.168.1.100`)

3. **Open the EchoCall app** 
   - Double-click `EchoCall.app` from `dist/mac/`
   - Or install from DMG

4. **Connect to the signaling server**:
   - The app defaults to `ws://localhost:8080`
   - Click "Connect"
   - Your ID will appear

### Machine 2+ (Remote Participants)

1. **Open the EchoCall app**

2. **Enter the signaling server address**:
   - Replace `localhost` with the server's IP address
   - Example: `ws://192.168.1.100:8080`
   - Click "Connect"

3. **Your ID will appear** once connected

4. **To make a call**:
   - Get the other person's ID (they share it with you)
   - Enter it in the "Peer ID to call" field
   - Adjust echo settings if desired
   - Click "Call"

---

## Network Requirements

- All machines must be on the **same network** (or have proper port forwarding)
- Port 8080 must be accessible on the machine running the signaling server
- For macOS: System Preferences > Security & Privacy > Firewall
  - Either disable firewall temporarily for testing
  - Or allow incoming connections for the Terminal/node

---

## Testing Locally (Same Machine)

1. Run signaling server: `./start-signaling-server.sh`
2. Open two instances of the app: `npm run dev` (in two terminals)
3. Both connect to `ws://localhost:8080`
4. Copy ID from Instance 1
5. Paste into Instance 2 and click "Call"
6. Adjust echo delay and gain to hear the effect

---

## Echo Settings

- **Echo Delay**: 0-1000ms (time between original and echo)
- **Echo Gain**: 0-1 (volume of echo, where 1 = same volume as original)
- Settings can be adjusted in real-time during a call
- Set delay to 0 for no echo (clean audio only)

---

## Files Created

- `dist/mac/EchoCall.app` - The packaged application
- `dist/EchoCall-0.1.0.dmg` - DMG installer (easiest to distribute)
- `dist/EchoCall-0.1.0-mac.zip` - Zip archive
- `start-signaling-server.sh` - Script to start signaling server

---

## Troubleshooting

**App won't open (macOS)**:
- Right-click the app > Open (to bypass Gatekeeper)
- Or: System Preferences > Security & Privacy > Allow app to open

**Can't connect to signaling server**:
- Check the server is running (`./start-signaling-server.sh`)
- Verify the IP address is correct
- Check firewall settings
- Make sure you're on the same network

**No audio during call**:
- Check microphone permissions (System Preferences > Security & Privacy > Microphone)
- Check speaker volume is up
- Look at browser console (DevTools) for errors

---

## Distribution Checklist

To distribute to someone in another room:

1. ✅ Build the app: `npm run dist`
2. ✅ Copy `dist/EchoCall-0.1.0.dmg` to a USB drive or share via network
3. ✅ On the server machine:
   - Copy entire project folder OR just:
     - `start-signaling-server.sh`
     - `package.json`
     - `src/` folder
     - Run `npm install` if needed
4. ✅ Start signaling server on one machine
5. ✅ Share the server's IP address with all participants
6. ✅ Everyone installs and opens the app
7. ✅ Everyone enters the signaling server URL
8. ✅ Exchange IDs and make calls!
