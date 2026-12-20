import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { xano } from '@/lib/xano';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import apeBot from '@/assets/ape-bot.jpeg';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  // Initialize conversation and load messages on mount
  useEffect(() => {
    const initConversation = async () => {
      try {
        const conv = await xano.getOrCreateConversation();
        setConversationId(conv.id);

        // Try to load existing messages from Xano
        if (conv.id) {
          try {
            const savedMessages = await xano.getConversationMessages(conv.id);
            if (savedMessages && savedMessages.length > 0) {
              // Convert saved messages to our Message format
              const loadedMessages: Message[] = savedMessages.map((msg: any) => ({
                id: msg.id?.toString() || Date.now().toString(),
                role: msg.role as 'user' | 'assistant',
                content: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content),
                timestamp: new Date(msg.created_at || Date.now()),
              }));
              setMessages(loadedMessages);
              return; // Don't show welcome message if we have history
            }
          } catch (loadError) {
            console.log('No previous messages found, starting fresh conversation');
          }
        }

        // Add welcome message if no previous messages
        if (user) {
          const welcomeMessage: Message = {
            id: 'welcome-' + Date.now(),
            role: 'assistant',
            content: `Hello ${user.name || 'there'}! I'm your Freight Dispatch Assistant. I can help you with:

* **Quoting freight rates**
* **Booking shipments**
* **Tracking shipment status**

How can I assist you today?`,
            timestamp: new Date(),
          };
          setMessages([welcomeMessage]);
        }
      } catch (error) {
        console.error('Failed to initialize conversation:', error);
      }
    };
    initConversation();
  }, [user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Prepare user context for the agent
      const userContext = {
        user_id: user?.id,
        name: user?.name,
        email: user?.email,
        account_id: user?.account_id || 22,
      };

      // Prepare message history for the agent
      const history = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await xano.sendAgentMessage(userMessage.content, history, userContext);

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        console.error('Chat response not OK:', response.status, errorText);
        throw new Error(`Failed to get response: ${response.status}`);
      }

      // Stream response from Freight Flow Agent
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          // Fix escaped unicode characters in response
          const cleanedChunk = chunk
            .replace(/\\u0027/g, "'")
            .replace(/\\u0022/g, '"')
            .replace(/\\n/g, '\n');

          assistantContent += cleanedChunk;

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessage.id
                ? { ...msg, content: assistantContent }
                : msg
            )
          );
        }
      }

      // Log message to conversation if we have a conversation ID
      if (conversationId && assistantContent) {
        try {
          await xano.logMessage(conversationId, 'user', userMessage.content);
          await xano.logMessage(conversationId, 'assistant', assistantContent);
        } catch (error) {
          console.error('Failed to log messages:', error);
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        title: 'Error',
        description: 'Failed to get response from Freight Flow Agent.',
        variant: 'destructive',
      });

      // Add fallback message
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I'm having trouble processing your request. Please try again or contact support if the issue persists.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="relative flex h-full flex-col">
      {/* Ape Bot Photo - Top Right Corner */}
      <div className="absolute right-4 top-4 z-10">
        <img 
          src={apeBot} 
          alt="APE Bot" 
          className="h-12 w-12 rounded-full border-2 border-primary/30 object-cover shadow-md"
        />
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-auto p-4 pt-20">
        <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex max-w-[80%] items-start gap-3 ${
                    message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <img
                      src={apeBot}
                      alt="APE Bot"
                      className="h-8 w-8 rounded-full border border-primary/20 object-cover"
                    />
                  )}
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-3">
                  <img
                    src={apeBot}
                    alt="APE Bot"
                    className="h-8 w-8 rounded-full border border-primary/20 object-cover"
                  />
                  <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
