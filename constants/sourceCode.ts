export const APP_TSX_CODE = `
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { streamChatResponse, generateImage } from './services/geminiService';
import { Message, Role } from './types';
import { Header } from './components/Header';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { CodeViewer } from './components/CodeViewer';

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: Role.AI,
      content: "Hello! I'm a Gemini-powered AI chatbot. How can I help you today?\\n\\nTo generate an image, start your message with \`/imagine\` followed by a description.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCodeViewerOpen, setIsCodeViewerOpen] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to the bottom of the chat container when messages change
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages]);

  const handleTextGeneration = async (messageText: string) => {
    // Add a placeholder for the AI response
    setMessages((prev) => [...prev, { role: Role.AI, content: '' }]);

    try {
      const stream = await streamChatResponse(messageText);
      for await (const chunk of stream) {
        const chunkText = chunk.text;
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastMessageIndex = newMessages.length - 1;
          newMessages[lastMessageIndex] = {
            ...newMessages[lastMessageIndex],
            content: newMessages[lastMessageIndex].content + chunkText,
          };
          return newMessages;
        });
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError('Error: ' + errorMessage);
      setMessages((prev) => {
        const updatedMessages = [...prev];
        updatedMessages[updatedMessages.length - 1] = {
          role: Role.AI,
          content: "Sorry, I couldn't process your request. " + errorMessage,
        };
        return updatedMessages;
      });
    }
  };

  const handleImageGeneration = async (messageText: string) => {
    const prompt = messageText.trim().substring(8).trim();
    setMessages((prev) => [...prev, { role: Role.AI, content: \`🎨 Generating an image for: "\${prompt}"...\` }]);

    try {
      const imageUrl = await generateImage(prompt);
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastMessageIndex = newMessages.length - 1;
        newMessages[lastMessageIndex] = {
          role: Role.AI,
          content: \`Here is the image you requested for: "\${prompt}"\`,
          imageUrl: imageUrl,
        };
        return newMessages;
      });
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during image generation.';
      setError('Error: ' + errorMessage);
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastMessageIndex = newMessages.length - 1;
        newMessages[lastMessageIndex] = {
          role: Role.AI,
          content: \`Sorry, I couldn't generate the image. \${errorMessage}\`,
        };
        return newMessages;
      });
    }
  };

  const handleSendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim()) return;

    const userMessage: Message = { role: Role.USER, content: messageText };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    if (messageText.trim().startsWith('/imagine ')) {
      await handleImageGeneration(messageText);
    } else {
      await handleTextGeneration(messageText);
    }

    setIsLoading(false);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-200 font-sans">
      <Header onToggleCodeViewer={() => setIsCodeViewerOpen(!isCodeViewerOpen)} />
      
      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          {messages.map((msg, index) => (
            <ChatMessage key={index} message={msg} />
          ))}
          {error && (
            <div className="flex justify-start">
                <div className="max-w-xl p-4 rounded-lg bg-red-900/50 border border-red-500 text-red-300">
                    {error}
                </div>
            </div>
          )}
        </div>
      </main>

      <ChatInput
        input={input}
        setInput={setInput}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
      <CodeViewer 
        isOpen={isCodeViewerOpen}
        onClose={() => setIsCodeViewerOpen(false)}
      />
    </div>
  );
}

export default App;
`;