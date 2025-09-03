import React from 'react';
import { Message, Role } from '../types';
import { Icon } from './icons';

interface ChatMessageProps {
  message: Message;
}

const UserAvatar: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white flex-shrink-0">
    Y
  </div>
);

const BotAvatar: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-white flex-shrink-0">
    <Icon name="bot" className="w-5 h-5"/>
  </div>
);


export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  const renderContent = () => {
    if (message.imageUrl) {
      return (
        <div className="flex flex-col gap-2">
            <p className="text-sm italic text-gray-300">{message.content}</p>
            <img src={message.imageUrl} alt={message.content} className="rounded-lg object-cover" />
        </div>
      );
    }
    // Simple markdown parsing for code blocks and bold text
    return message.content.split(/(\`\`\`[\s\S]*?\`\`\`|\*\*[^*]+\*\*)/g).map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
            const code = part.slice(3, -3).trim();
            const lang = code.split('\n')[0];
            const content = code.substring(lang.length).trim();
            return (
                <pre key={index} className="bg-gray-800 rounded-md p-3 my-2 overflow-x-auto">
                    <code className="text-sm font-mono text-cyan-300">{content}</code>
                </pre>
            );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={index}>{part.slice(2, -2)}</strong>
        }
        return part;
    });
  }

  return (
    <div className={`flex items-start gap-3 my-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && <BotAvatar />}
      <div
        className={`max-w-xl p-4 rounded-2xl shadow-md ${
          message.imageUrl ? '' : 'prose prose-invert prose-p:my-2 prose-headings:my-2'
        } ${
          isUser
            ? 'bg-indigo-600 text-white rounded-br-none'
            : 'bg-gray-700 text-gray-200 rounded-bl-none'
        }`}
      >
        {renderContent()}

      </div>
      {isUser && <UserAvatar />}
    </div>
  );
};