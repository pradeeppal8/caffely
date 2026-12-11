import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { launchImageLibrary } from 'react-native-image-picker';
import { ArrowLeft, Check, CheckCheck, Paperclip, Phone, Send, Smile, Video, WifiOff } from 'lucide-react-native';
import { useAppTheme } from '../../context/ThemeContext';
import { useCalls } from '../../context/CallContext';
import useKeyboardPadding from '../../hooks/useKeyboardPadding';
import { ChatMessage, getSocket, newMessageId } from '../../services/realtime';
import { SERVER_URL } from '../../config';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;
type UiMessage = ChatMessage & { pending?: boolean };

const clock = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** Live chat between customer and driver (Socket.IO, see /server). */
export default function ChatScreen({ navigation, route }: Props) {
  const { roomId, role, peerName, title } = route.params;
  const { colors, isDark } = useAppTheme();
  const { startCall } = useCalls();
  const { padding, onLayout } = useKeyboardPadding();

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [text, setText] = useState('');
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [peerTyping, setPeerTyping] = useState(false);
  const [readUpTo, setReadUpTo] = useState(0);
  const listRef = useRef<FlatList<UiMessage>>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const s = getSocket(role);
    const join = () =>
      s.emit('room:join', { roomId, title }, (res: { messages: ChatMessage[] }) => {
        setMessages(res.messages);
        setLoading(false);
        const lastTheirs = [...res.messages].reverse().find(m => m.from !== role);
        if (lastTheirs) {
          s.emit('chat:read', { roomId, upTo: lastTheirs.at });
        }
      });
    const onConnect = () => {
      setConnected(true);
      join();
    };
    const onDisconnect = () => setConnected(false);
    const onMessage = (p: { roomId: string; message: ChatMessage }) => {
      if (p.roomId !== roomId) {
        return;
      }
      setMessages(list => (list.some(m => m.id === p.message.id) ? list : [...list, p.message]));
      setPeerTyping(false);
      s.emit('chat:read', { roomId, upTo: p.message.at });
    };
    const onRead = (p: { roomId: string; upTo: number }) => p.roomId === roomId && setReadUpTo(u => Math.max(u, p.upTo));
    const onTyping = (p: { roomId: string; typing: boolean }) => p.roomId === roomId && setPeerTyping(p.typing);

    setConnected(s.connected);
    if (s.connected) {
      join();
    }
    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);
    s.on('chat:message', onMessage);
    s.on('chat:read', onRead);
    s.on('chat:typing', onTyping);
    // If the server can't be reached, stop the spinner after a moment.
    const giveUp = setTimeout(() => setLoading(false), 5000);
    return () => {
      clearTimeout(giveUp);
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
      s.off('chat:message', onMessage);
      s.off('chat:read', onRead);
      s.off('chat:typing', onTyping);
    };
  }, [roomId, role, title]);

  const send = (content: { text?: string; image?: string }) => {
    const s = getSocket(role);
    const message: UiMessage = { id: newMessageId(), from: role, at: Date.now(), pending: true, ...content };
    setMessages(list => [...list, message]);
    // 'pending' is local UI state only — don't send it.
    const payload: ChatMessage = { id: message.id, from: message.from, at: message.at, text: message.text, image: message.image };
    s.emit('chat:send', { roomId, message: payload }, (res: { ok: boolean; message: ChatMessage }) => {
      if (res?.ok) {
        setMessages(list => list.map(m => (m.id === message.id ? { ...res.message } : m)));
      }
    });
  };

  const sendText = () => {
    const t = text.trim();
    if (!t) {
      return;
    }
    send({ text: t });
    setText('');
    getSocket(role).emit('chat:typing', { roomId, typing: false });
  };

  const onChangeText = (t: string) => {
    setText(t);
    const s = getSocket(role);
    s.emit('chat:typing', { roomId, typing: true });
    if (typingTimer.current) {
      clearTimeout(typingTimer.current);
    }
    typingTimer.current = setTimeout(() => s.emit('chat:typing', { roomId, typing: false }), 2000);
  };

  const attach = async () => {
    const res = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      maxWidth: 900,
      maxHeight: 900,
      quality: 0.6,
      includeBase64: true,
    });
    const a = res.assets?.[0];
    if (res.errorCode) {
      Alert.alert('Could not open photos', res.errorMessage ?? res.errorCode);
    } else if (a?.base64) {
      send({ image: `data:${a.type ?? 'image/jpeg'};base64,${a.base64}` });
    }
  };

  const renderItem = ({ item }: { item: UiMessage }) => {
    const mine = item.from === role;
    const read = mine && !item.pending && item.at <= readUpTo;
    const meta = (
      <View style={styles.meta}>
        <Text style={[styles.time, mine ? styles.timeMine : { color: colors.textFaint }]}>{clock(item.at)}</Text>
        {mine ? (
          item.pending ? (
            <Check size={14} color="rgba(255,255,255,0.6)" />
          ) : (
            <CheckCheck size={14} color={read ? '#FFFFFF' : 'rgba(255,255,255,0.6)'} />
          )
        ) : null}
      </View>
    );
    if (item.image) {
      return (
        <View style={[styles.row, mine && styles.rowMine]}>
          <View>
            <Image source={{ uri: item.image }} style={styles.photo} />
            <View style={styles.photoMeta}>{meta}</View>
          </View>
        </View>
      );
    }
    return (
      <View style={[styles.row, mine && styles.rowMine]}>
        <View style={[styles.bubble, mine ? { backgroundColor: colors.primary } : { backgroundColor: colors.surface }]}>
          <Text style={[styles.msg, mine ? styles.msgMine : { color: colors.text }]}>{item.text}</Text>
          {meta}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <View style={[styles.root, { paddingBottom: padding }]} onLayout={onLayout}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Back">
            <ArrowLeft size={26} color={colors.text} />
          </Pressable>
          <View style={styles.headerMid}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {peerName}
            </Text>
            {peerTyping ? <Text style={[styles.sub, { color: colors.primary }]}>typing…</Text> : null}
          </View>
          <Pressable
            onPress={() => startCall({ roomId, role, video: false, peerName })}
            hitSlop={10}
            accessibilityLabel={`Voice call ${peerName}`}>
            <Phone size={22} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={() => startCall({ roomId, role, video: true, peerName })}
            hitSlop={10}
            style={styles.videoBtn}
            accessibilityLabel={`Video call ${peerName}`}>
            <Video size={24} color={colors.text} />
          </Pressable>
        </View>

        {!connected ? (
          <View style={[styles.offline, { backgroundColor: colors.surface }]}>
            <WifiOff size={16} color={colors.danger} />
            <Text style={[styles.offlineText, { color: colors.textMuted }]} numberOfLines={2}>
              Not connected to chat server ({SERVER_URL}). Reconnecting…
            </Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={m => m.id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            ListEmptyComponent={
              <Text style={[styles.empty, { color: colors.textMuted }]}>Say hi to {peerName} 👋</Text>
            }
          />
        )}

        <View style={[styles.composer, { borderTopColor: colors.divider }]}>
          <View style={[styles.inputBox, { backgroundColor: colors.surface }]}>
            <Pressable onPress={() => setText(t => t + '😊')} hitSlop={8} accessibilityLabel="Add emoji">
              <Smile size={20} color={colors.placeholder} />
            </Pressable>
            <TextInput
              value={text}
              onChangeText={onChangeText}
              placeholder="Type a message ..."
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.primary}
              multiline
              maxLength={1000}
              style={[styles.input, { color: colors.text }]}
            />
            <Pressable onPress={attach} hitSlop={8} accessibilityLabel="Send a photo">
              <Paperclip size={20} color={colors.placeholder} />
            </Pressable>
          </View>
          <Pressable
            onPress={sendText}
            disabled={!text.trim()}
            style={[styles.send, { backgroundColor: colors.primary }, !text.trim() && styles.sendDisabled]}
            accessibilityLabel="Send message">
            <Send size={22} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 14, gap: 16 },
  headerMid: { flex: 1, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 2 },
  videoBtn: { marginLeft: -2 },
  offline: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 24, padding: 10, borderRadius: 12 },
  offlineText: { flex: 1, fontSize: 12 },
  loader: { marginTop: 40 },
  list: { paddingHorizontal: 16, paddingVertical: 12, gap: 10, flexGrow: 1 },
  row: { flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '78%', borderRadius: 16, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  msg: { fontSize: 15, lineHeight: 22 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 2 },
  time: { fontSize: 10 },
  timeMine: { color: 'rgba(255,255,255,0.85)' },
  msgMine: { color: '#FFFFFF' },
  photo: { width: 200, height: 200, borderRadius: 14, backgroundColor: '#00000022' },
  photoMeta: { position: 'absolute', right: 8, bottom: 6, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 8, paddingHorizontal: 6 },
  empty: { textAlign: 'center', marginTop: 60, fontSize: 15 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, borderTopWidth: 1 },
  inputBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, paddingHorizontal: 14, minHeight: 52 },
  input: { flex: 1, fontSize: 15, maxHeight: 110, paddingVertical: 10 },
  send: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { opacity: 0.6 },
});
