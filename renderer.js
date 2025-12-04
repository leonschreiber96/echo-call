// WebRTC Call Application with Echo
let ws = null;
let peer = null;
let myId = null;
let audioContext = null;
let localStream = null;
let remoteAudio = null;

// Audio processing nodes
let sourceNode = null;
let delayNode = null;
let gainNode = null;
let destinationNode = null;

// UI Elements
const signalingUrlInput = document.getElementById('signalingUrlInput');
const connectBtn = document.getElementById('connectBtn');
const myIdDisplay = document.getElementById('myIdDisplay');
const peerIdInput = document.getElementById('peerIdInput');
const callBtn = document.getElementById('callBtn');
const hangupBtn = document.getElementById('hangupBtn');
const statusDiv = document.getElementById('status');
const delaySlider = document.getElementById('delaySlider');
const gainSlider = document.getElementById('gainSlider');
const delayValue = document.getElementById('delayValue');
const gainValue = document.getElementById('gainValue');

// Update display values
delaySlider.addEventListener('input', (e) => {
  delayValue.textContent = e.target.value;
  if (delayNode) {
    delayNode.delayTime.value = e.target.value / 1000;
  }
});

gainSlider.addEventListener('input', (e) => {
  gainValue.textContent = e.target.value;
  if (gainNode) {
    gainNode.gain.value = parseFloat(e.target.value);
  }
});

// Connect to signaling server
function connectToSignaling() {
  const signalingUrl = signalingUrlInput.value.trim();
  
  if (!signalingUrl) {
    updateStatus('Please enter signaling server URL', 'error');
    return;
  }
  
  updateStatus('Connecting to signaling server...', 'info');
  signalingUrlInput.disabled = true;
  connectBtn.disabled = true;
  
  ws = new WebSocket(signalingUrl);
  
  ws.onopen = () => {
    myId = 'user_' + Math.random().toString(36).substr(2, 9);
    ws.send(JSON.stringify({ type: 'register', id: myId }));
    console.log('Connected to signaling server', { myId, signalingUrl, timestamp: new Date().toISOString() });
  };
  
  ws.onmessage = async (event) => {
    const message = JSON.parse(event.data);
    console.log('Received message:', message);
    
    switch (message.type) {
      case 'registered':
        myIdDisplay.textContent = myId;
        updateStatus('Connected. Ready to call or receive calls.', 'success');
        callBtn.disabled = false;
        break;
        
      case 'offer':
        // Receiving a call
        updateStatus(`Incoming call from ${message.from}...`, 'info');
        await handleIncomingCall(message);
        break;
        
      case 'answer':
        if (peer) {
          peer.signal(message.signal);
        }
        break;
        
      case 'ice-candidate':
        if (peer && message.candidate) {
          peer.signal(message.candidate);
        }
        break;
        
      case 'error':
        updateStatus('Error: ' + message.message, 'error');
        break;
    }
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
    updateStatus('Connection error. Is signaling server running?', 'error');
  };
  
  ws.onclose = () => {
    console.log('Disconnected from signaling server');
    updateStatus('Disconnected from server. Click Connect to retry.', 'error');
    myIdDisplay.textContent = 'Not connected';
    signalingUrlInput.disabled = false;
    connectBtn.disabled = false;
    callBtn.disabled = true;
  };
}

// Connect button handler
connectBtn.addEventListener('click', () => {
  connectToSignaling();
});

// Initialize call (caller side)
callBtn.addEventListener('click', async () => {
  const peerId = peerIdInput.value.trim();
  if (!peerId) {
    updateStatus('Please enter a peer ID', 'error');
    return;
  }
  
  try {
    updateStatus('Initiating call...', 'info');
    await setupLocalAudio();
    
    peer = new SimplePeer({
      initiator: true,
      stream: createProcessedStream(),
      trickle: true
    });
    
    setupPeerHandlers(peerId);
    
    peer.on('signal', (signal) => {
      ws.send(JSON.stringify({
        type: 'offer',
        to: peerId,
        signal: signal
      }));
      console.log('Sent offer to', peerId);
    });
    
  } catch (error) {
    console.error('Error initiating call:', error);
    updateStatus('Error: ' + error.message, 'error');
  }
});

// Handle incoming call (receiver side)
async function handleIncomingCall(message) {
  try {
    await setupLocalAudio();
    
    peer = new SimplePeer({
      initiator: false,
      stream: createProcessedStream(),
      trickle: true
    });
    
    setupPeerHandlers(message.from);
    
    peer.on('signal', (signal) => {
      ws.send(JSON.stringify({
        type: 'answer',
        to: message.from,
        signal: signal
      }));
      console.log('Sent answer to', message.from);
    });
    
    peer.signal(message.signal);
    
  } catch (error) {
    console.error('Error handling incoming call:', error);
    updateStatus('Error: ' + error.message, 'error');
  }
}

// Setup local audio with echo processing
async function setupLocalAudio() {
  if (localStream) return; // Already set up
  
  localStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false
    }
  });
  
  audioContext = new AudioContext();
  
  // Create audio processing nodes for local monitoring with echo
  sourceNode = audioContext.createMediaStreamSource(localStream);
  delayNode = audioContext.createDelay(5.0);
  gainNode = audioContext.createGain();
  
  // Set initial values
  delayNode.delayTime.value = delaySlider.value / 1000;
  gainNode.gain.value = parseFloat(gainSlider.value);
  
  // Connect for local monitoring: hear yourself with echo
  // Direct path - hear yourself immediately
  sourceNode.connect(audioContext.destination);
  // Echo path - hear yourself with delay
  sourceNode.connect(delayNode);
  delayNode.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  console.log('Local audio setup complete', {
    delay: delaySlider.value + 'ms',
    gain: gainSlider.value,
    sampleRate: audioContext.sampleRate,
    mode: 'Self-monitoring with echo'
  });
}

// Create processed audio stream for WebRTC
function createProcessedStream() {
  // Send CLEAN audio to the other person (no echo)
  return localStream;
}

// Setup peer connection handlers
function setupPeerHandlers(peerId) {
  peer.on('connect', () => {
    console.log('Peer connected:', peerId);
    updateStatus(`Connected to ${peerId}`, 'success');
    callBtn.disabled = true;
    hangupBtn.disabled = false;
  });
  
  peer.on('stream', (stream) => {
    console.log('Received remote stream', stream);
    console.log('Remote stream tracks:', stream.getTracks());
    // Play remote audio
    if (!remoteAudio) {
      remoteAudio = new Audio();
      remoteAudio.autoplay = true;
      remoteAudio.srcObject = stream;
      remoteAudio.play().then(() => {
        console.log('Remote audio playing');
      }).catch(err => {
        console.error('Error playing remote audio:', err);
      });
    }
  });
  
  peer.on('close', () => {
    console.log('Peer connection closed');
    cleanupCall();
  });
  
  peer.on('error', (error) => {
    console.error('Peer error:', error);
    updateStatus('Call error: ' + error.message, 'error');
    cleanupCall();
  });
}

// Hang up call
hangupBtn.addEventListener('click', () => {
  cleanupCall();
});

// Cleanup call resources
function cleanupCall() {
  if (peer) {
    peer.destroy();
    peer = null;
  }
  
  if (remoteAudio) {
    remoteAudio.pause();
    remoteAudio.srcObject = null;
    remoteAudio = null;
  }
  
  if (sourceNode) sourceNode.disconnect();
  if (delayNode) delayNode.disconnect();
  if (gainNode) gainNode.disconnect();
  if (destinationNode) destinationNode.disconnect();
  
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }
  
  if (audioContext) {
    audioContext.close();
    audioContext = null;
  }
  
  sourceNode = null;
  delayNode = null;
  gainNode = null;
  destinationNode = null;
  
  updateStatus('Call ended. Ready for next call.', 'info');
  callBtn.disabled = false;
  hangupBtn.disabled = true;
  
  console.log('Call cleanup complete', { timestamp: new Date().toISOString() });
}

function updateStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = 'status ' + type;
}

// Initialize
console.log('Echo Call initialized', {
  userAgent: navigator.userAgent,
  timestamp: new Date().toISOString()
});

// Status message
updateStatus('Enter signaling server URL and click Connect', 'info');
