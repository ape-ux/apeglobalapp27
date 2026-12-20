import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Minimize2, Ship, Sparkles, HeadphonesIcon, MessageSquare } from 'lucide-react';
import { Button } from '../ui/button';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { chatService } from '../../services/chatService';
import { cn } from '../../lib/utils';
import type { ChatMessage as ChatMessageType, ChatAgent } from '../../types';

interface AIChatPanelProps {
    isOpen: boolean;
    onClose: () => void;
    defaultAgent?: ChatAgent;
}

const AGENTS: { id: ChatAgent; name: string; icon: React.ReactNode; color: string }[] = [
    { id: 'freight_flow', name: 'FreightFlow', icon: <Ship className="h-4 w-4" />, color: 'bg-blue-500' },
    { id: 'einstein', name: 'Einstein', icon: <Sparkles className="h-4 w-4" />, color: 'bg-purple-500' },
    { id: 'customer_service', name: 'Support', icon: <HeadphonesIcon className="h-4 w-4" />, color: 'bg-green-500' },
];

const WELCOME_MESSAGES: Record<ChatAgent, string> = {
    freight_flow: "Hi! I'm the FreightFlow Agent. I can help you get quotes, book shipments, and track your freight. What would you like to do today?",
    einstein: "Hello! I'm Einstein, your AI logistics assistant. I can analyze container data, review LFD alerts, and provide intelligent recommendations. How can I help?",
    customer_service: "Welcome! I'm here to help with any questions about our logistics services. What can I assist you with today?",
};

export function AIChatPanel({ isOpen, onClose, defaultAgent = 'freight_flow' }: AIChatPanelProps) {
    const [messages, setMessages] = useState<ChatMessageType[]>([]);
    const [activeAgent, setActiveAgent] = useState<ChatAgent>(defaultAgent);
    const [isLoading, setIsLoading] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [sessionId, setSessionId] = useState<string | undefined>();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            const welcomeMessage = chatService.createAssistantMessage(
                WELCOME_MESSAGES[activeAgent],
                activeAgent
            );
            setMessages([welcomeMessage]);
        }
    }, [isOpen, activeAgent, messages.length]);

    const handleAgentChange = (agent: ChatAgent) => {
        if (agent !== activeAgent) {
            setActiveAgent(agent);
            setMessages([
                chatService.createSystemMessage(`Switched to ${chatService.getAgentName(agent)}`),
                chatService.createAssistantMessage(WELCOME_MESSAGES[agent], agent),
            ]);
            setSessionId(undefined);
        }
    };

    const handleSend = async (content: string) => {
        const userMessage = chatService.createUserMessage(content, activeAgent);
        setMessages((prev) => [...prev, userMessage]);
        setIsLoading(true);

        try {
            const response = await chatService.sendMessage({
                message: content,
                agent: activeAgent,
                sessionId,
            });

            setSessionId(response.sessionId);

            const assistantMessage = chatService.createAssistantMessage(
                response.response,
                activeAgent,
                {
                    action: response.action,
                }
            );
            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            const errorMessage = chatService.createAssistantMessage(
                "I'm sorry, I encountered an error processing your request. Please try again.",
                activeAgent
            );
            setMessages((prev) => [...prev, errorMessage]);
            console.error('Chat error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    if (isMinimized) {
        return (
            <div className="fixed bottom-4 right-4 z-50">
                <Button
                    onClick={() => setIsMinimized(false)}
                    className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
                >
                    <MessageSquare className="h-6 w-6" />
                </Button>
            </div>
        );
    }

    return (
        <div className="fixed bottom-4 right-4 z-50 w-96 h-[600px] max-h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary to-primary/80 text-white">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
                        {AGENTS.find((a) => a.id === activeAgent)?.icon}
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm">
                            {chatService.getAgentName(activeAgent)}
                        </h3>
                        <p className="text-xs text-white/70">AI Assistant</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsMinimized(true)}
                        className="h-8 w-8 text-white hover:bg-white/20"
                    >
                        <Minimize2 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="h-8 w-8 text-white hover:bg-white/20"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Agent Selector */}
            <div className="flex gap-1 p-2 bg-gray-50 border-b">
                {AGENTS.map((agent) => (
                    <button
                        key={agent.id}
                        onClick={() => handleAgentChange(agent.id)}
                        className={cn(
                            'flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-all',
                            activeAgent === agent.id
                                ? `${agent.color} text-white`
                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        )}
                    >
                        {agent.icon}
                        <span>{agent.name}</span>
                    </button>
                ))}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto bg-white">
                {messages.map((message) => (
                    <ChatMessage key={message.id} message={message} />
                ))}
                {isLoading && (
                    <div className="flex gap-3 py-4 px-4">
                        <div className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center text-white',
                            AGENTS.find((a) => a.id === activeAgent)?.color
                        )}>
                            {AGENTS.find((a) => a.id === activeAgent)?.icon}
                        </div>
                        <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <ChatInput
                onSend={handleSend}
                loading={isLoading}
                placeholder={`Ask ${chatService.getAgentName(activeAgent)}...`}
            />
        </div>
    );
}

export default AIChatPanel;
