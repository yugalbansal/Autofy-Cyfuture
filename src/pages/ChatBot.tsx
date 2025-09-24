import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bot, 
  Send, 
  ArrowLeft, 
  Download, 
  Upload, 
  Sparkles, 
  MessageCircle,
  Loader2,
  CheckCircle,
  Copy,
  RotateCcw,
  Zap,
  User
} from 'lucide-react';
import Sidebar from '../components/Sidebar';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  workflow?: any;
  isTyping?: boolean;
}

interface WorkflowStep {
  step_type: 'trigger' | 'action';
  service_name: string;
  event_type: string;
  configuration: Record<string, any>;
}

interface GeneratedWorkflow {
  name: string;
  description: string;
  steps: WorkflowStep[];
}

interface ChatResponse {
  success: boolean;
  response: string;
  workflow?: GeneratedWorkflow;
  workflow_id?: string;
  workflow_json?: any;
  conversation_step: string;
  error?: string;
}

const ChatBot: React.FC = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hi! I'm your Autofy AI assistant. I'll help you create powerful automation workflows through conversation. What would you like to automate today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentWorkflow, setCurrentWorkflow] = useState<GeneratedWorkflow | null>(null);
  const [conversationStep, setConversationStep] = useState<'initial' | 'clarifying' | 'generating' | 'reviewing'>('initial');
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Add typing indicator
  const addTypingMessage = () => {
    const typingMessage: Message = {
      id: Date.now().toString(),
      type: 'bot',
      content: '',
      timestamp: new Date(),
      isTyping: true
    };
    setMessages(prev => [...prev, typingMessage]);
    return typingMessage.id;
  };

  // Remove typing indicator and add real message
  const replaceTypingMessage = (typingId: string, content: string, workflow?: any) => {
    setMessages(prev => prev.map(msg => 
      msg.id === typingId 
        ? { ...msg, content, isTyping: false, workflow }
        : msg
    ));
  };

  // Chat with AI and generate response or workflow
  const chatWithAI = async (userMessage: string) => {
    setIsLoading(true);
    const typingId = addTypingMessage();

    try {
      // Build conversation history for context
      const conversationHistory = messages.slice(-10).map(msg => ({
        type: msg.type,
        content: msg.content
      }));

      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          user_id: 'demo-user-123',
          conversation_history: conversationHistory
        }),
      });

      const data: ChatResponse = await response.json();

      if (data.success) {
        setConversationStep(data.conversation_step === 'workflow_generated' ? 'reviewing' : 'clarifying');
        
        if (data.workflow) {
          setCurrentWorkflow(data.workflow);
          setWorkflowId(data.workflow_id);
        }

        replaceTypingMessage(
          typingId,
          data.response,
          data.workflow || data.workflow_json
        );
      } else {
        replaceTypingMessage(
          typingId,
          data.response || 'I had trouble understanding that. Could you try rephrasing?'
        );
      }
    } catch (error) {
      replaceTypingMessage(
        typingId,
        "I'm having trouble connecting right now. Please try again in a moment."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Smart conversation flow
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageContent = inputValue.trim();
    setInputValue('');

    // Send to AI chat endpoint
    await chatWithAI(messageContent);
  };

  // Save workflow to backend
  const saveWorkflow = async () => {
    if (!currentWorkflow) return;

    const typingId = addTypingMessage();
    
    try {
      const response = await fetch('http://localhost:8000/api/upload-workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflow_json: currentWorkflow,
          user_id: 'demo-user-123'
        }),
      });

      const data = await response.json();

      if (data.success) {
        replaceTypingMessage(
          typingId,
          `🎉 Workflow "${currentWorkflow.name}" has been saved successfully! You can find it in your dashboard.\n\nWould you like to create another workflow?`
        );
        setConversationStep('initial');
        setCurrentWorkflow(null);
      } else {
        replaceTypingMessage(
          typingId,
          `Sorry, I couldn't save the workflow. Error: ${data.error || 'Unknown error'}`
        );
      }
    } catch (error) {
      replaceTypingMessage(
        typingId,
        "There was an error saving the workflow. Please try again."
      );
    }
  };

  // Download workflow as JSON
  const downloadWorkflow = (workflowData?: any) => {
    const dataToDownload = workflowData || currentWorkflow;
    if (!dataToDownload) return;

    const blob = new Blob([JSON.stringify(dataToDownload, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    // Better filename with timestamp
    const filename = `${dataToDownload.name?.replace(/\s+/g, '_').toLowerCase() || 'workflow'}_${new Date().toISOString().slice(0, 10)}.json`;
    a.download = filename;
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // Show success message
    const successMsg: Message = {
      id: Date.now().toString(),
      type: 'bot',
      content: `📥 Downloaded "${filename}" successfully! You can now import this workflow into any Autofy instance.`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, successMsg]);
  };

  // Copy workflow to clipboard
  const copyWorkflow = (workflowData?: any) => {
    const dataToCopy = workflowData || currentWorkflow;
    if (!dataToCopy) return;
    
    const formattedJson = JSON.stringify(dataToCopy, null, 2);
    navigator.clipboard.writeText(formattedJson);
    
    // Show success message
    const successMsg: Message = {
      id: Date.now().toString(),
      type: 'bot',
      content: '📋 Workflow JSON copied to clipboard! You can paste it anywhere or save it as a .json file.',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, successMsg]);
  };

  // Reset conversation
  const resetChat = () => {
    setMessages([
      {
        id: '1',
        type: 'bot',
        content: "Hi! I'm your Autofy AI assistant. I'll help you create powerful automation workflows through conversation. What would you like to automate today?",
        timestamp: new Date()
      }
    ]);
    setCurrentWorkflow(null);
    setConversationStep('initial');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-900">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/dashboard"
                className="p-2 rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Autofy AI Assistant</h1>
                  <p className="text-gray-400 text-sm">Create workflows through conversation</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {currentWorkflow && (
                <>
                  <button
                    onClick={() => copyWorkflow()}
                    className="p-2 rounded-lg bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 transition-colors"
                    title="Copy JSON to clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => downloadWorkflow()}
                    className="p-2 rounded-lg bg-green-500/20 text-green-300 hover:bg-green-500/30 transition-colors"
                    title="Download JSON"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </>
              )}
              <button
                onClick={resetChat}
                className="p-2 rounded-lg bg-gray-600/20 text-gray-300 hover:bg-gray-600/30 transition-colors"
                title="Reset conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-3xl rounded-2xl px-6 py-4 ${
                  message.type === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-800 text-gray-100 border border-gray-700'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === 'user' 
                      ? 'bg-blue-600' 
                      : 'bg-gradient-to-r from-purple-500 to-blue-500'
                  }`}>
                    {message.type === 'user' ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    {message.isTyping ? (
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-gray-400 text-sm">AI is thinking...</span>
                      </div>
                    ) : (
                      <>
                        <div className="whitespace-pre-wrap">{message.content}</div>
                        {message.workflow && (
                          <div className="mt-4 p-4 bg-gray-700/50 rounded-xl border border-gray-600">
                            <div className="flex items-center space-x-2 mb-2">
                              <Zap className="w-4 h-4 text-yellow-400" />
                              <span className="font-semibold text-yellow-400">Generated Workflow</span>
                            </div>
                            <div className="text-sm space-y-2">
                              <div><strong>Name:</strong> {message.workflow.name}</div>
                              <div><strong>Steps:</strong> {message.workflow.steps.length}</div>
                              <div className="flex space-x-2 mt-3">
                                <button
                                  onClick={() => saveWorkflow()}
                                  className="px-3 py-1 bg-green-500 text-white rounded-lg text-xs hover:bg-green-600 transition-colors"
                                >
                                  <CheckCircle className="w-3 h-3 inline mr-1" />
                                  Save Workflow
                                </button>
                                <button
                                  onClick={() => downloadWorkflow()}
                                  className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600 transition-colors"
                                >
                                  <Download className="w-3 h-3 inline mr-1" />
                                  Download JSON
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                    <div className="text-xs opacity-60 mt-2">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-gray-800 border-t border-gray-700 p-6 flex-shrink-0">
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe what you'd like to automate..."
                className="w-full bg-gray-700 text-white placeholder-gray-400 border border-gray-600 rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isLoading}
              />
              {inputValue && (
                <button
                  onClick={() => setInputValue('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-200"
                >
                  ×
                </button>
              )}
            </div>
            
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="bg-blue-500 text-white p-3 rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          
          {/* Quick Actions */}
          <div className="flex space-x-2 mt-3">
            <button
              onClick={() => setInputValue("Create a workflow that sends me a Slack notification when I get important emails")}
              className="px-3 py-1 bg-gray-600/50 text-gray-300 rounded-lg text-sm hover:bg-gray-600 transition-colors"
            >
              Email → Slack
            </button>
            <button
              onClick={() => setInputValue("When I get Reddit posts about programming, summarize them with AI and save to Notion")}
              className="px-3 py-1 bg-gray-600/50 text-gray-300 rounded-lg text-sm hover:bg-gray-600 transition-colors"
            >
              Reddit → AI → Notion
            </button>
            <button
              onClick={() => setInputValue("Send weekly reports to my team every Monday morning")}
              className="px-3 py-1 bg-gray-600/50 text-gray-300 rounded-lg text-sm hover:bg-gray-600 transition-colors"
            >
              Weekly Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;