import React, { useEffect, useRef, useState } from 'react';
import {
  Linking,
  PermissionsAndroid,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  mediaDevices,
  MediaStream,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
  RTCView,
} from 'react-native-webrtc';
import InCallManager from 'react-native-incall-manager';
import {
  ArrowLeft,
  Mic,
  MicOff,
  PhoneOff,
  SwitchCamera,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { ICE_SERVERS } from '../../config';
import { useApp } from '../../context/AppContext';
import { DRIVER } from '../../data/driver';
import { getSocket } from '../../services/realtime';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Call'>;
type Status = 'starting' | 'calling' | 'connecting' | 'connected' | 'declined' | 'ended' | 'failed' | 'denied';

const NO_ANSWER_MS = 45000;

/** 'granted' | 'denied' | 'blocked' (user chose "Don't allow" for good — only Settings can fix it). */
async function askPermissions(video: boolean) {
  if (Platform.OS !== 'android') {
    return 'granted' as const;
  }
  const wanted = [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO];
  if (video) {
    wanted.push(PermissionsAndroid.PERMISSIONS.CAMERA);
  }
  const res = await PermissionsAndroid.requestMultiple(wanted);
  if (wanted.every(p => res[p] === PermissionsAndroid.RESULTS.GRANTED)) {
    return 'granted' as const;
  }
  return wanted.some(p => res[p] === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN)
    ? ('blocked' as const)
    : ('denied' as const);
}

const mmss = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

function RoundBtn({
  onPress,
  danger,
  active,
  label,
  children,
}: {
  onPress: () => void;
  danger?: boolean;
  active?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.btn,
        danger ? styles.btnDanger : active ? styles.btnActive : styles.btnGlass,
        pressed && styles.pressed,
      ]}>
      {children}
    </Pressable>
  );
}

/** Real voice / video call over WebRTC (signaling through the realtime server). */
export default function CallScreen({ navigation, route }: Props) {
  const { roomId, role, video, incoming, callId, peerName } = route.params;
  const insets = useSafeAreaInsets();
  const { profile } = useApp();

  const [status, setStatus] = useState<Status>('starting');
  const [local, setLocal] = useState<MediaStream | null>(null);
  const [remote, setRemote] = useState<MediaStream | null>(null);
  const [remoteTracks, setRemoteTracks] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(video);
  const [cameraOn, setCameraOn] = useState(video);
  const [seconds, setSeconds] = useState(0);
  const [blocked, setBlocked] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localRef = useRef<MediaStream | null>(null);
  const endedRef = useRef(false);

  const myName =
    role === 'driver' ? DRIVER.name : `${profile.firstName} ${profile.lastName}`.trim() || 'Customer';

  // Call timer.
  useEffect(() => {
    if (status !== 'connected') {
      return;
    }
    const t = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  useEffect(() => {
    const socket = getSocket(role);
    const pendingIce: RTCIceCandidate[] = [];
    let noAnswer: ReturnType<typeof setTimeout> | undefined;
    const mine = (p: { callId?: string }) => p.callId === callId;

    const finish = (next: Status, notifyPeer: boolean) => {
      if (endedRef.current) {
        return;
      }
      endedRef.current = true;
      if (notifyPeer) {
        socket.emit('call:end', { roomId, callId });
      }
      setStatus(next);
      setTimeout(() => navigation.canGoBack() && navigation.goBack(), next === 'ended' ? 600 : 1600);
    };

    const flushIce = async () => {
      const pc = pcRef.current;
      while (pc && pendingIce.length) {
        await pc.addIceCandidate(pendingIce.shift()!).catch(() => {});
      }
    };

    const onAccept = async (p: { callId: string }) => {
      if (!mine(p) || !pcRef.current) {
        return;
      }
      clearTimeout(noAnswer);
      setStatus('connecting');
      const offer = await pcRef.current.createOffer({});
      await pcRef.current.setLocalDescription(offer);
      socket.emit('webrtc:offer', { roomId, callId, sdp: pcRef.current.localDescription });
    };
    const onOffer = async (p: { callId: string; sdp: RTCSessionDescription }) => {
      const pc = pcRef.current;
      if (!mine(p) || !pc) {
        return;
      }
      await pc.setRemoteDescription(new RTCSessionDescription(p.sdp));
      await flushIce();
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('webrtc:answer', { roomId, callId, sdp: pc.localDescription });
    };
    const onAnswer = async (p: { callId: string; sdp: RTCSessionDescription }) => {
      const pc = pcRef.current;
      if (!mine(p) || !pc) {
        return;
      }
      await pc.setRemoteDescription(new RTCSessionDescription(p.sdp));
      await flushIce();
    };
    const onIce = async (p: { callId: string; candidate: RTCIceCandidate }) => {
      const pc = pcRef.current;
      if (!mine(p) || !p.candidate) {
        return;
      }
      const c = new RTCIceCandidate(p.candidate);
      if (pc?.remoteDescription) {
        await pc.addIceCandidate(c).catch(() => {});
      } else {
        pendingIce.push(c);
      }
    };
    const onDecline = (p: { callId: string }) => mine(p) && finish('declined', false);
    const onEnd = (p: { callId: string }) => mine(p) && finish('ended', false);

    socket.on('call:accept', onAccept);
    socket.on('webrtc:offer', onOffer);
    socket.on('webrtc:answer', onAnswer);
    socket.on('webrtc:ice', onIce);
    socket.on('call:decline', onDecline);
    socket.on('call:end', onEnd);

    (async () => {
      const perm = await askPermissions(video);
      if (perm !== 'granted') {
        if (incoming) {
          socket.emit('call:decline', { roomId, callId });
        }
        endedRef.current = true;
        setStatus('denied');
        if (perm === 'blocked') {
          setBlocked(true); // stay open so the user can tap "Open Settings"
        } else {
          setTimeout(() => navigation.canGoBack() && navigation.goBack(), 2000);
        }
        return;
      }
      try {
        InCallManager.start({ media: video ? 'video' : 'audio' });
        InCallManager.setForceSpeakerphoneOn(video);
      } catch {}

      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: video ? { facingMode: 'user', width: 640, height: 480, frameRate: 24 } : false,
      });
      if (endedRef.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      localRef.current = stream;
      setLocal(stream);

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      pcRef.current = pc;
      stream.getTracks().forEach(t => pc.addTrack(t, stream));
      pc.addEventListener('icecandidate', (e: any) => {
        if (e.candidate) {
          socket.emit('webrtc:ice', { roomId, callId, candidate: e.candidate });
        }
      });
      // Audio and video arrive as separate track events on the same stream; the
      // stream object doesn't change, so bump a counter to re-render for each one.
      pc.addEventListener('track', (e: any) => {
        const s: MediaStream | undefined = e.streams?.[0];
        if (s) {
          setRemote(s);
          setRemoteTracks(n => n + 1);
        }
      });
      pc.addEventListener('connectionstatechange', () => {
        const st = pc.connectionState;
        if (st === 'connected') {
          setStatus('connected');
        } else if (st === 'failed') {
          finish('failed', true);
        }
      });

      if (incoming) {
        setStatus('connecting');
        socket.emit('call:accept', { roomId, callId });
      } else {
        setStatus('calling');
        socket.emit('call:invite', { roomId, callId, video, name: myName });
        noAnswer = setTimeout(() => finish('ended', true), NO_ANSWER_MS);
      }
    })().catch(() => finish('failed', true));

    return () => {
      clearTimeout(noAnswer);
      socket.off('call:accept', onAccept);
      socket.off('webrtc:offer', onOffer);
      socket.off('webrtc:answer', onAnswer);
      socket.off('webrtc:ice', onIce);
      socket.off('call:decline', onDecline);
      socket.off('call:end', onEnd);
      if (!endedRef.current) {
        endedRef.current = true;
        socket.emit('call:end', { roomId, callId });
      }
      localRef.current?.getTracks().forEach(t => t.stop());
      pcRef.current?.close();
      pcRef.current = null;
      try {
        InCallManager.stop();
      } catch {}
    };
    // One call per screen instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hangUp = () => navigation.goBack(); // cleanup above tells the other side

  const toggleMute = () => {
    localRef.current?.getAudioTracks().forEach(t => (t.enabled = muted));
    setMuted(m => !m);
  };
  const toggleSpeaker = () => {
    try {
      InCallManager.setForceSpeakerphoneOn(!speaker);
    } catch {}
    setSpeaker(s => !s);
  };
  const toggleCamera = () => {
    localRef.current?.getVideoTracks().forEach(t => (t.enabled = !cameraOn));
    setCameraOn(c => !c);
  };
  const switchCamera = () => {
    localRef.current?.getVideoTracks().forEach(t => (t as any)._switchCamera?.());
  };

  const statusText =
    status === 'connected'
      ? `${mmss(seconds)} mins`
      : status === 'calling'
      ? 'Ringing…'
      : status === 'connecting' || status === 'starting'
      ? 'Connecting…'
      : status === 'declined'
      ? 'Call declined'
      : status === 'denied'
      ? 'Microphone / camera permission denied'
      : status === 'failed'
      ? 'Call failed'
      : 'Call ended';

  const initials = peerName
    .split(/\s+/)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const showRemoteVideo = video && remoteTracks > 0 && !!remote && remote.getVideoTracks().length > 0;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* background: remote video, or the colourful gradient for voice calls */}
      {showRemoteVideo ? (
        <RTCView streamURL={remote!.toURL()} style={StyleSheet.absoluteFill} objectFit="cover" />
      ) : (
        <Svg style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="callBg" x1="0" y1="0" x2="0.4" y2="1">
              <Stop offset="0" stopColor={video ? '#3A3D46' : '#22D3EE'} />
              <Stop offset="0.45" stopColor={video ? '#2A2D35' : '#E879F9'} />
              <Stop offset="1" stopColor={video ? '#181A20' : '#FB7A4B'} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#callBg)" />
        </Svg>
      )}

      <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={hangUp} hitSlop={12} accessibilityLabel="Back and end call">
          <ArrowLeft size={26} color="#FFFFFF" />
        </Pressable>
      </View>

      {!showRemoteVideo || status !== 'connected' ? (
        <View style={styles.center}>
          <View style={[styles.avatar, { backgroundColor: DRIVER.color }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{peerName}</Text>
          <Text style={styles.status}>{statusText}</Text>
          {blocked ? (
            <>
              <Text style={styles.hint}>
                Allow Microphone{video ? ' and Camera' : ''} for Caffely in Settings › Permissions, then call again.
              </Text>
              <Pressable
                onPress={() => Linking.openSettings()}
                style={({ pressed }) => [styles.settingsBtn, pressed && styles.pressed]}
                accessibilityRole="button">
                <Text style={styles.settingsText}>Open Settings</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      ) : (
        <Text style={[styles.timerOverlay, { top: insets.top + 16 }]}>{mmss(seconds)}</Text>
      )}

      {/* self view */}
      {video && local && cameraOn ? (
        <View style={[styles.pip, { bottom: insets.bottom + 130 }]}>
          <RTCView streamURL={local.toURL()} style={StyleSheet.absoluteFill} objectFit="cover" mirror zOrder={1} />
          <Pressable onPress={switchCamera} style={styles.pipSwitch} hitSlop={8} accessibilityLabel="Switch camera">
            <SwitchCamera size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : null}

      <View style={[styles.controls, { paddingBottom: insets.bottom + 32 }]}>
        <RoundBtn onPress={hangUp} danger label="End call">
          <PhoneOff size={26} color="#FFFFFF" />
        </RoundBtn>
        {video ? (
          <RoundBtn onPress={toggleCamera} active={!cameraOn} label={cameraOn ? 'Turn camera off' : 'Turn camera on'}>
            {cameraOn ? <Video size={24} color="#FFFFFF" /> : <VideoOff size={24} color="#FFFFFF" />}
          </RoundBtn>
        ) : null}
        <RoundBtn onPress={toggleSpeaker} active={speaker} label={speaker ? 'Speaker off' : 'Speaker on'}>
          {speaker ? <Volume2 size={24} color="#FFFFFF" /> : <VolumeX size={24} color="#FFFFFF" />}
        </RoundBtn>
        <RoundBtn onPress={toggleMute} active={muted} label={muted ? 'Unmute' : 'Mute'}>
          {muted ? <MicOff size={24} color="#FFFFFF" /> : <Mic size={24} color="#FFFFFF" />}
        </RoundBtn>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#181A20' },
  top: { paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 150, height: 150, borderRadius: 75, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 48, fontWeight: '900' },
  name: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', marginTop: 24 },
  status: { color: '#FFFFFF', fontSize: 15, marginTop: 12, opacity: 0.95 },
  hint: { color: '#FFFFFF', fontSize: 13, marginTop: 16, opacity: 0.85, textAlign: 'center', paddingHorizontal: 40 },
  settingsBtn: { marginTop: 18, backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 24, paddingVertical: 12 },
  settingsText: { color: '#181A20', fontSize: 15, fontWeight: '800' },
  timerOverlay: {
    position: 'absolute',
    alignSelf: 'center',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pip: {
    position: 'absolute',
    right: 20,
    width: 110,
    height: 150,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  pipSwitch: { position: 'absolute', right: 6, bottom: 6 },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 22,
  },
  btn: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  btnDanger: { backgroundColor: '#F75555' },
  btnGlass: { backgroundColor: 'rgba(255,255,255,0.25)' },
  btnActive: { backgroundColor: 'rgba(255,255,255,0.5)' },
  pressed: { opacity: 0.8 },
});
