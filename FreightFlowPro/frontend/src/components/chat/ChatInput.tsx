import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { Send, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ChatInputProps {
    onSend: (message: string) => void;
    disabled?: boolean;
    loading?: boolean;
    placeholder?: string;
}

export function ChatInput({ onSend, disabled, loading, placeholder = 'Type your message...' }: ChatInputProps) {
    const [message, setMessage] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
        }
    }, [message]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim() && !disabled && !loading) {
            onSend(message.trim());
            setMessage('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex items-end gap-2 p-4 border-t bg-white">
            <div className="flex-1 relative">
                <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled || loading}
                    rows={1}
                    className={cn(
                        'w-full resize-none rounded-xl border border-gray-200 px-4 py-3 pr-12',
                        'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary',
                        'placeholder:text-gray-400 text-gray-900',
                        'disabled:bg-gray-50 disabled:cursor-not-allowed',
                        'min-h-[48px] max-h-[150px]'
                    )}
                />
            </div>

            <Button
                type="submit"
                size="icon"
                disabled={!message.trim() || disabled || loading}
                className={cn(
                    'h-12 w-12 rounded-xl flex-shrink-0',
                    'transition-all duration-200',
                    message.trim() && !loading
                        ? 'bg-primary hover:bg-primary/90'
                        : 'bg-gray-200 cursor-not-allowed'
                )}
            >
                {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                    <Send className="h-5 w-5" />
                )}
            </Button>
        </form>
    );
}

export default ChatInput;
