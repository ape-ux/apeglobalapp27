import { cn } from '../../lib/utils';
import type { ChatMessage as ChatMessageType, ChatAgent } from '../../types';
import { Bot, User, Sparkles, Ship, HeadphonesIcon } from 'lucide-react';

interface ChatMessageProps {
    message: ChatMessageType;
}

const agentIcons: Record<ChatAgent, React.ReactNode> = {
    freight_flow: <Ship className="h-4 w-4" />,
    einstein: <Sparkles className="h-4 w-4" />,
    customer_service: <HeadphonesIcon className="h-4 w-4" />,
};

const agentColors: Record<ChatAgent, string> = {
    freight_flow: 'bg-blue-500',
    einstein: 'bg-purple-500',
    customer_service: 'bg-green-500',
};

export function ChatMessage({ message }: ChatMessageProps) {
    const isUser = message.role === 'user';
    const isSystem = message.role === 'system';

    if (isSystem) {
        return (
            <div className="flex justify-center py-2">
                <div className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                    {message.content}
                </div>
            </div>
        );
    }

    return (
        <div
            className={cn(
                'flex gap-3 py-4 px-4',
                isUser ? 'flex-row-reverse' : 'flex-row'
            )}
        >
            <div
                className={cn(
                    'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                    isUser
                        ? 'bg-primary text-white'
                        : message.agent
                            ? agentColors[message.agent]
                            : 'bg-gray-500',
                    !isUser && 'text-white'
                )}
            >
                {isUser ? (
                    <User className="h-4 w-4" />
                ) : message.agent ? (
                    agentIcons[message.agent]
                ) : (
                    <Bot className="h-4 w-4" />
                )}
            </div>

            <div
                className={cn(
                    'flex flex-col max-w-[80%]',
                    isUser ? 'items-end' : 'items-start'
                )}
            >
                <div
                    className={cn(
                        'rounded-2xl px-4 py-2',
                        isUser
                            ? 'bg-primary text-white rounded-br-md'
                            : 'bg-gray-100 text-gray-900 rounded-bl-md'
                    )}
                >
                    <div className="prose prose-sm max-w-none">
                        <MessageContent content={message.content} />
                    </div>
                </div>

                <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                    <span>{formatTime(message.timestamp)}</span>
                    {message.agent && !isUser && (
                        <span className="capitalize">{message.agent.replace('_', ' ')}</span>
                    )}
                </div>
            </div>
        </div>
    );
}

function MessageContent({ content }: { content: string }) {
    const lines = content.split('\n');

    return (
        <div className="space-y-2">
            {lines.map((line, index) => {
                if (line.startsWith('# ')) {
                    return <h3 key={index} className="font-bold text-lg">{line.substring(2)}</h3>;
                }
                if (line.startsWith('## ')) {
                    return <h4 key={index} className="font-semibold text-base">{line.substring(3)}</h4>;
                }
                if (line.startsWith('### ')) {
                    return <h5 key={index} className="font-medium">{line.substring(4)}</h5>;
                }
                if (line.startsWith('- ') || line.startsWith('* ')) {
                    return (
                        <li key={index} className="ml-4 list-disc">
                            {line.substring(2)}
                        </li>
                    );
                }
                if (line.match(/^\d+\. /)) {
                    return (
                        <li key={index} className="ml-4 list-decimal">
                            {line.replace(/^\d+\. /, '')}
                        </li>
                    );
                }
                if (line.startsWith('```')) {
                    return null;
                }
                if (line.trim() === '') {
                    return <br key={index} />;
                }
                return <p key={index}>{formatInlineStyles(line)}</p>;
            })}
        </div>
    );
}

function formatInlineStyles(text: string): React.ReactNode {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    const boldRegex = /\*\*(.+?)\*\*/g;
    let match;
    let lastIndex = 0;

    while ((match = boldRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        parts.push(<strong key={key++}>{match[1]}</strong>);
        lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : remaining;
}

function formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
}

export default ChatMessage;
