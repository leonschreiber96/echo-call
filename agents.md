
# Project overview
This project focuses on creating a voice call application for research purposes. The calling functionality has a very limited set of features and is not intended for consumer use. The research is about testing the impact of echo on conversation quality.

Additionally, the tool communicated with an external experimental server via an API. This server stores user data, questionnaire responses, and experimental metadata.

⚠️ The application can not be a web application and must be a standalone desktop application in order to leverage low-level audio APIs (e.g. ASIO) for echo processing.

# Tech Stack
- **Framework**: Electron (desktop application)
- **Language**: TypeScript
- **UI**: HTML/CSS with simple vanilla JS
- **WebRTC**: simple-peer or native WebRTC APIs
- **Audio Processing**: Web Audio API for echo effects
- **Build Tool**: Vite or Webpack

# Features
- Simple UI: Call button, end call button, and status display.
- Voice call functionality using WebRTC.
- Adding of echo effects
- Integration with an external experimental server via API.
- Basic error handling and user feedback.
- Logging of
   1. Call start and end times
   2. Delay and gain of echo (if any)
   3. User actions (e.g., button clicks)
   4. Errors encountered during the call
   5. All WebRTC connection events and statistics

# Echo effect
- Echo should be configurable in terms of delay (in milliseconds) and gain.
- Include a "test" mode to allow users to adjust echo parameters before the call.
- Echo effect should be applied to the outgoing audio stream.
- Echo should have least amount of delay on top of the configured delay (e.g. because of audio driver buffering, processing time, etc.)