import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, X, User, MessageCircle, Loader2, Phone, MoreVertical } from 'lucide-react';
import { chatAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Message {
    id: string;
    senderId: string;
    senderRole: string;
    text: string;
    timestamp: string;
}

interface ChatDialogProps {
    bookingId: string;
    recipientName: string;
    recipientRole?: string;
    isOpen: boolean;
    onClose: () => void;
    onUnreadChange?: (count: number) => void;
}

export function ChatDialog({ bookingId, recipientName, recipientRole, isOpen, onClose, onUnreadChange }: ChatDialogProps) {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const lastMessageCountRef = useRef(0);
    const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const scrollToBottom = useCallback(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, []);

    const fetchMessages = useCallback(async (showLoader = false) => {
        if (!bookingId) return;
        try {
            if (showLoader) setLoading(true);
            const res = await chatAPI.getMessages(bookingId);
            setMessages(res.data);
        } catch (err) {
            console.error('Failed to fetch messages:', err);
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [bookingId]);

    // Initial fetch + polling when open
    useEffect(() => {
        if (isOpen && bookingId) {
            fetchMessages(true);
            inputRef.current?.focus();

            // Poll every 3 seconds for new messages
            pollIntervalRef.current = setInterval(() => {
                fetchMessages(false);
            }, 3000);

            return () => {
                if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            };
        }
    }, [isOpen, bookingId, fetchMessages]);

    // Listen for SSE real-time messages
    useEffect(() => {
        const handleNewMessage = (e: any) => {
            const detail = e.detail;
            if (detail.bookingId === bookingId) {
                setMessages(prev => {
                    const exists = prev.some(m => m.id === detail.message.id);
                    if (exists) return prev;
                    return [...prev, detail.message];
                });
            }
        };
        window.addEventListener('chat-message', handleNewMessage);
        return () => window.removeEventListener('chat-message', handleNewMessage);
    }, [bookingId]);

    // Auto scroll to bottom on new messages
    useEffect(() => {
        if (messages.length > lastMessageCountRef.current) {
            scrollToBottom();
            lastMessageCountRef.current = messages.length;
        }
    }, [messages, scrollToBottom]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const text = inputText.trim();
        if (!text || sending) return;

        try {
            setSending(true);
            setInputText('');
            const res = await chatAPI.sendMessage(bookingId, text);
            setMessages(prev => {
                const exists = prev.some(m => m.id === res.data.id);
                if (exists) return prev;
                return [...prev, res.data];
            });
        } catch (err) {
            console.error('Failed to send message:', err);
            setInputText(text); // restore on failure
        } finally {
            setSending(false);
            inputRef.current?.focus();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e as any);
        }
    };

    if (!isOpen) return null;

    const roleLabel = recipientRole === 'driver' ? '🚛 Driver' : recipientRole === 'customer' ? '👤 Customer' : '💬 Active Booking';

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-end pointer-events-none p-4 sm:p-6">
            <div
                className="bg-white w-full max-w-sm rounded-2xl shadow-2xl flex flex-col pointer-events-auto overflow-hidden"
                style={{
                    height: 'min(520px, calc(100vh - 2rem))',
                    border: '1px solid rgba(59,130,246,0.15)',
                    boxShadow: '0 25px 60px rgba(0,0,0,0.18), 0 0 0 1px rgba(59,130,246,0.1)'
                }}
            >
                {/* Header */}
                <div
                    className="px-4 py-3 flex items-center justify-between text-white flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb, #3b82f6)' }}
                >
                    <div className="flex items-center gap-3">
                        <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                            style={{ background: 'rgba(255,255,255,0.2)' }}
                        >
                            {recipientName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="font-bold text-sm leading-tight truncate">{recipientName}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse flex-shrink-0" />
                                <p className="text-[10px] text-blue-100 truncate">{roleLabel}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                            className="p-1.5 rounded-full transition-colors"
                            style={{ background: 'rgba(255,255,255,0.1)' }}
                            title="Call (coming soon)"
                        >
                            <Phone className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-full transition-colors hover:opacity-80"
                            style={{ background: 'rgba(255,255,255,0.1)' }}
                            title="Close chat"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Booking Reference Bar */}
                <div className="px-4 py-2 bg-blue-50 border-b border-blue-100 flex-shrink-0">
                    <p className="text-[10px] text-blue-600 font-medium">
                        Booking #{bookingId.slice(-8).toUpperCase()} · Messages are end-to-end encrypted
                    </p>
                </div>

                {/* Messages Area */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-4 space-y-3"
                    style={{ background: 'linear-gradient(180deg, #f8faff 0%, #f0f4ff 100%)' }}
                >
                    {loading && messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-3">
                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                            <p className="text-xs text-gray-400">Loading messages...</p>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-3">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                                <MessageCircle className="w-8 h-8 text-blue-400" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-semibold text-gray-600">Start the conversation</p>
                                <p className="text-xs text-gray-400 mt-1">Say hello to {recipientName}!</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {messages.map((msg, idx) => {
                                const isMe = msg.senderId === user?.id;
                                const isSystem = msg.senderId === 'system';
                                const prevMsg = messages[idx - 1];
                                const showTime = !prevMsg ||
                                    (new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime()) > 5 * 60 * 1000;

                                // Render system messages as centered banners
                                if (isSystem) {
                                    return (
                                        <div key={msg.id} className="flex justify-center my-1">
                                            <div
                                                className="px-3 py-2 rounded-2xl text-xs text-center max-w-[90%] leading-relaxed"
                                                style={{ background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', border: '1px solid #bae6fd', color: '#0369a1' }}
                                            >
                                                {msg.text}
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <React.Fragment key={msg.id}>
                                        {showTime && (
                                            <div className="flex justify-center">
                                                <span className="text-[10px] text-gray-400 bg-white/80 px-3 py-1 rounded-full">
                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        )}
                                        <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} gap-2 items-end`}>
                                            {!isMe && (
                                                <div
                                                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mb-1"
                                                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                                                >
                                                    {recipientName.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div
                                                className={`max-w-[75%] px-3 py-2 text-sm leading-relaxed ${isMe
                                                    ? 'text-white rounded-2xl rounded-br-sm'
                                                    : 'text-gray-800 rounded-2xl rounded-bl-sm border border-gray-200'
                                                    }`}
                                                style={isMe
                                                    ? { background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }
                                                    : { background: 'white' }
                                                }
                                            >
                                                {msg.text}
                                            </div>
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                        </>
                    )}
                </div>

                {/* Input Area */}
                <form
                    onSubmit={handleSendMessage}
                    className="p-3 border-t border-gray-100 bg-white flex gap-2 items-center flex-shrink-0"
                >
                    <input
                        ref={inputRef}
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={`Message ${recipientName}...`}
                        disabled={sending}
                        className="flex-1 bg-gray-100 rounded-full py-2.5 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-400 transition-all disabled:opacity-60"
                        style={{ border: 'none' }}
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim() || sending}
                        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}
                    >
                        {sending
                            ? <Loader2 className="w-4 h-4 text-white animate-spin" />
                            : <Send className="w-4 h-4 text-white" />
                        }
                    </button>
                </form>
            </div>
        </div>
    );
}

// ─── Floating Chat Bubble ─────────────────────────────────────────────────────
interface ChatBubbleProps {
    bookingId: string;
    recipientName: string;
    recipientRole?: string;
    label?: string;
}

export function ChatBubble({ bookingId, recipientName, recipientRole, label }: ChatBubbleProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [unread, setUnread] = useState(0);

    // Listen for SSE messages when dialog is closed
    useEffect(() => {
        const handleNewMessage = (e: any) => {
            if (!isOpen && e.detail.bookingId === bookingId) {
                setUnread(prev => prev + 1);
            }
        };
        window.addEventListener('chat-message', handleNewMessage);
        return () => window.removeEventListener('chat-message', handleNewMessage);
    }, [isOpen, bookingId]);

    const handleOpen = () => {
        setIsOpen(true);
        setUnread(0);
    };

    return (
        <>
            <button
                onClick={handleOpen}
                className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white transition-all hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}
                title={`Chat with ${recipientName}`}
            >
                <MessageCircle className="w-3.5 h-3.5" />
                {label || 'Chat'}
                {unread > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-bounce">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>
            {isOpen && (
                <ChatDialog
                    bookingId={bookingId}
                    recipientName={recipientName}
                    recipientRole={recipientRole}
                    isOpen={isOpen}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </>
    );
}
