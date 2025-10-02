import React from 'react';
import { motion } from 'framer-motion';
import { UserIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import { Message, Citation } from '../../types';

interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoading = false }) => {
  const isUser = message.role === 'user';

  return (
    <motion.div
      className={`flex gap-3 mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {!isUser && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <ChatBubbleLeftRightIcon className="w-5 h-5 text-primary-600" />
          </div>
        </div>
      )}

      <div className={`max-w-3xl ${isUser ? 'order-first' : ''}`}>
        <div
          className={`px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-primary-600 text-white rounded-br-md'
              : 'bg-gray-100 text-gray-900 rounded-bl-md'
          }`}
        >
          <div className="prose prose-sm max-w-none">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>

          {/* Citations */}
          {message.citations && message.citations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="text-xs text-gray-500 mb-2">Sources:</div>
              <div className="space-y-1">
                {message.citations.map((citation, index) => (
                  <CitationLink key={index} citation={citation} />
                ))}
              </div>
            </div>
          )}

          {/* Loading indicator */}
          {isLoading && (
            <div className="mt-2 flex items-center space-x-1">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
              <span className="text-xs text-gray-500 ml-2">Thinking...</span>
            </div>
          )}
        </div>

        <div className={`text-xs text-gray-500 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>

      {isUser && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-gray-600" />
          </div>
        </div>
      )}
    </motion.div>
  );
};

interface CitationLinkProps {
  citation: Citation;
}

const CitationLink: React.FC<CitationLinkProps> = ({ citation }) => {
  const handleCitationClick = () => {
    // TODO: Implement PDF viewer navigation
    console.log('Navigate to page:', citation.pageNumber, 'in document:', citation.documentName);
  };

  return (
    <button
      onClick={handleCitationClick}
      className="block w-full text-left p-2 rounded hover:bg-gray-50 transition-colors"
    >
      <div className="text-sm text-gray-700">
        {citation.text.length > 100 
          ? `${citation.text.substring(0, 100)}...` 
          : citation.text
        }
      </div>
      <div className="text-xs text-gray-500 mt-1">
        {citation.documentName} - Page {citation.pageNumber}
        {citation.confidence && (
          <span className="ml-2">
            ({Math.round(citation.confidence * 100)}% confidence)
          </span>
        )}
      </div>
    </button>
  );
};
