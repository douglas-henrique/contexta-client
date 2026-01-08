'use client';

import { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { queryAPI } from '@/lib/api';
import { QueryResponse, QuerySource } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: QuerySource[];
  timestamp: Date;
}

export default function ChatPage() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !session?.user || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await queryAPI.query(userMessage.content, session.user.id);
      
      if (response.ok) {
        const data: QueryResponse = await response.json();
        
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.answer,
          sources: data.sources,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        let errorMessage: Message;
        try {
          const errorData = await response.json();
          const errorText = errorData.error || errorData.detail || 'Failed to process query. Please try again.';
          
          // Check if it's a service unavailable error (FastAPI not running)
          if (response.status === 503) {
            errorText = 'Query service is unavailable. Please ensure the FastAPI server is running on port 8002.';
          }
          
          errorMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `Error: ${errorText}`,
            timestamp: new Date(),
          };
        } catch {
          // If response is not JSON, use status text
          errorMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `Error: ${response.statusText || 'Failed to process query. Please try again.'}`,
            timestamp: new Date(),
          };
        }
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Query failed:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: error instanceof Error && error.message.includes('fetch')
          ? 'Unable to connect to the query service. Please ensure the FastAPI server is running on port 8002.'
          : 'Sorry, something went wrong. Please check your connection and try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AI Chat</h1>
        <p className="mt-2 text-gray-600">
          Ask questions about your documents and get AI-powered answers
        </p>
      </div>

      <Card className="h-[calc(100vh-280px)] flex flex-col">
        <CardHeader className="border-b">
          <CardTitle>Chat with your documents</CardTitle>
          <CardDescription>
            The AI will search through your documents to answer your questions
          </CardDescription>
        </CardHeader>

        {/* Messages Area */}
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Start a conversation
                </h3>
                <p className="text-gray-600">
                  Ask any question about your documents. The AI will search through them
                  and provide answers with source citations.
                </p>
                <div className="mt-6 space-y-2 text-left bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">Example questions:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• What is the main topic of my documents?</li>
                    <li>• Summarize the key points from the uploaded files</li>
                    <li>• What does the document say about [specific topic]?</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <div className="flex-shrink-0">
                        {message.role === 'user' ? (
                          <div className="h-6 w-6 rounded-full bg-white text-blue-600 flex items-center justify-center text-xs font-bold">
                            {session?.user?.first_name?.[0] || session?.user?.username?.[0] || 'U'}
                          </div>
                        ) : (
                          <div className="h-6 w-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                            AI
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium mb-1">
                          {message.role === 'user' ? 'You' : 'AI Assistant'}
                        </p>
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                      </div>
                    </div>

                    {/* Sources */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs font-medium text-gray-700 mb-2">
                          Sources ({message.sources.length}):
                        </p>
                        <div className="space-y-2">
                          {message.sources.map((source, idx) => (
                            <div
                              key={idx}
                              className="bg-white rounded p-2 text-xs text-gray-700"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge variant="outline" className="text-xs">
                                  Document #{source.document_id}
                                </Badge>
                                <span className="text-gray-500">
                                  Score: {(source.score * 100).toFixed(1)}%
                                </span>
                              </div>
                              <p className="text-gray-600 line-clamp-2">
                                {source.text_preview}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-xs opacity-70 mt-2">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-4 max-w-[80%]">
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <span className="text-sm text-gray-600">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </CardContent>

        {/* Input Area */}
        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your documents..."
              className="flex-1 min-h-[60px] max-h-[120px] resize-none"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()} className="self-end">
              {loading ? 'Sending...' : 'Send'}
            </Button>
          </form>
          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send, Shift + Enter for new line
          </p>
        </div>
      </Card>
    </div>
  );
}
