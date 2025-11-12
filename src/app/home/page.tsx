'use client';
import { useEffect, useState } from 'react';
import { Send, Trash2, Menu, X } from 'lucide-react';
import Image from "next/image";

export default function ChatServicesUI() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [services, setServices] = useState([
    { id: 1, name: 'Gmail', connected: false, image: '/icons/gmail.png' },
  ]);
  const [showServices, setShowServices] = useState(false);


  useEffect(() => {
    const isConnected = document.cookie.includes('connected=1') || localStorage.getItem('gmailConnected') === 'true';
    if (isConnected) {
        toggleConnection(1);
        localStorage.setItem('gmailConnected', 'true');
        fetchMessages();
    }
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/gmail/message/get');
      if (res.ok) {
        const data = await res.json();
        console.log('Gmail Profile:', data);
      } else {
        console.error('Failed to fetch Gmail messages');
      }
    } catch (error) {
      console.error('Error fetching Gmail messages:', error);
    }
  }

  const AuthGoogle = async () => {
    window.location.assign('/api/gmail/oauth')
  }

  const handleSend = () => {
    if (message.trim()) {
      setMessages([...messages, { text: message, timestamp: new Date() }]);
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleConnection = (id) => {
    setServices(services.map(service => 
      service.id === id ? { ...service, connected: !service.connected } : service
    ));
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 relative">
      <div className="flex-1 flex flex-col border-r border-gray-700">
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Haven</h2>
          <button
            onClick={() => setShowServices(!showServices)}
            className="md:hidden bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg p-2 transition-colors"
            title="Toggle services"
          >
            {showServices ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 mt-8">
              Start a conversation...
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className="bg-gray-800 rounded-lg p-3 max-w-2xl">
                <p className="text-gray-100">{msg.text}</p>
                <span className="text-xs text-gray-500 mt-1 block">
                  {msg.timestamp.toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 bg-gray-800 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSend}
              className="bg-green-700 hover:bg-emerald-800 cursor-pointer text-white rounded-lg px-4 py-3 transition-colors"
              title="Send message"
            >
              <Send size={20} />
            </button>
            <button
              onClick={() => setMessages([])}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg px-4 py-3 transition-colors"
              title="Clear chat"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Services Panel */}
      <div className={`
        w-80 flex flex-col bg-gray-800
        md:relative md:translate-x-0
        fixed inset-y-0 right-0 z-50
        transform transition-transform duration-300
        ${showServices ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
      `}>
        {/* Services Header */}
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Connected Services</h2>
          {/* Close button for mobile */}
          <button
            onClick={() => setShowServices(false)}
            className="md:hidden bg-gray-900 hover:bg-gray-700 text-gray-300 rounded-lg p-2 transition-colors"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Services List */}
        <div className="flex-1 overflow-y-auto p-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-gray-900 rounded-lg p-4 mb-3 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Image
                  src={service.image}
                  alt={service.name}
                  width={32}
                  height={32}
                  className=""
                />
                <div className="text-lg font-medium">{service.name}</div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    service.connected
                      ? 'bg-green-900 text-green-300'
                      : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {service.connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              {!service.connected && <button
                onClick={() => AuthGoogle()}
                className={`px-4 py-2 rounded-lg cursor-pointer font-medium transition-colors ${
                  service.connected
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-green-700 hover:bg-emerald-800 text-white'
                }`}
              >
                {service.connected ? 'Disconnect' : 'Connect'}
              </button>}
            </div>
          ))}
        </div>
      </div>

      {/* Overlay for mobile */}
      {showServices && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setShowServices(false)}
        />
      )}
    </div>
  );
}