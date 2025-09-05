// ChatContext.js
import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [message, setMessage] = useState({});
  const [isAnswerLoading, setIsAnswerLoading] = useState(false);

  const onAsk = (msg, img, type) => {
    setMessage({ msg, img, type });
  };

  return (
    <ChatContext.Provider value={{ message, onAsk, setIsAnswerLoading, isAnswerLoading }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
