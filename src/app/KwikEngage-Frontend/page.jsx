"use client";

import { useEffect, useState, useRef } from "react";

export default function KwikEngagePage() {
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState({});
  const [selectedNumber, setSelectedNumber] = useState(null);

  const messagesEndRef = useRef(null);

  // AUTO SCROLL
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ================= FETCH MESSAGES =================
  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/kwikengage-messages", {
        cache: "no-store",
      });

      const data = await res.json();

      console.log("✅ API Response:", data);

      if (data.success) {
        // NORMALIZE MESSAGE DATA
        const normalizedMessages = (data.messages || []).map((msg) => ({
          ...msg,

          // SAFE TEXT
          text:
            msg.text ||
            msg.message ||
            msg.body ||
            msg.caption ||
            "",

          // SAFE CONTENT TYPE
          content_type: msg.content_type || "text",

          // SAFE TIMESTAMP
          timestamp: msg.timestamp || new Date().toISOString(),
        }));

        console.log("✅ Normalized:", normalizedMessages);

        setMessages(normalizedMessages);

        // AUTO SELECT FIRST CHAT
        if (
          normalizedMessages.length > 0 &&
          !selectedNumber
        ) {
          setSelectedNumber(normalizedMessages[0].number);
        }
      }
    } catch (error) {
      console.log("❌ Fetch Error:", error);
    }
  };

  // INITIAL LOAD + AUTO REFRESH
  useEffect(() => {
    fetchMessages();

    const interval = setInterval(() => {
      fetchMessages();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // ================= SEND MESSAGE =================
  const sendMessage = async (number) => {
    try {
      const message = reply[number];

      if (!message || !message.trim()) {
        alert("Enter message");
        return;
      }

      const res = await fetch("/api/send-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          number,
          message,
        }),
      });

      const data = await res.json();

      console.log("✅ Send Response:", data);

      if (data.success) {
        setReply((prev) => ({
          ...prev,
          [number]: "",
        }));

        fetchMessages();
      } else {
        alert(data.error || "Send failed");
      }
    } catch (error) {
      console.log("❌ Send Error:", error);
      alert("Send Error");
    }
  };

  // ================= CONVERSATIONS =================
  const conversations = {};

  messages.forEach((msg) => {
    if (!msg.number) return;

    if (!conversations[msg.number]) {
      conversations[msg.number] = {
        number: msg.number,
        name: msg.name || "Unknown",
        messages: [],
      };
    }

    conversations[msg.number].messages.push(msg);
  });

  // SORT MESSAGES
  Object.keys(conversations).forEach((number) => {
    conversations[number].messages.sort(
      (a, b) =>
        new Date(a.timestamp).getTime() -
        new Date(b.timestamp).getTime()
    );
  });

  const uniqueNumbers = Object.keys(conversations);

  const currentConversation = selectedNumber
    ? conversations[selectedNumber]
    : null;

  return (
    <div className="flex h-screen bg-gray-100">
      {/* ================= SIDEBAR ================= */}
      <div className="w-80 bg-white border-r border-gray-300 flex flex-col">
        
        {/* HEADER */}
        <div className="p-4 border-b border-gray-300 bg-green-600">
          <h1 className="text-2xl font-bold text-white">
            Bharattapp BM
          </h1>

          <p className="text-xs text-green-100">
            WhatsApp Business
          </p>
        </div>

        {/* SEARCH */}
        <div className="p-4 border-b border-gray-200">
          <input
            type="text"
            placeholder="Search conversations..."
            className="w-full px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none"
          />
        </div>

        {/* CONVERSATION LIST */}
        <div className="flex-1 overflow-y-auto">
          {uniqueNumbers.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              No conversations yet
            </div>
          ) : (
            uniqueNumbers.map((number) => {
              const convo = conversations[number];

              return (
                <div
                  key={number}
                  onClick={() =>
                    setSelectedNumber(number)
                  }
                  className={`p-4 border-b border-gray-100 cursor-pointer transition ${
                    selectedNumber === number
                      ? "bg-gray-100 border-l-4 border-l-green-600"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {convo.name}
                      </h3>

                      <p className="text-xs text-gray-500">
                        {number}
                      </p>
                    </div>

                    <div className="text-xs text-gray-400 ml-2">
                      {convo.messages.length}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ================= CHAT AREA ================= */}
      <div className="flex-1 flex flex-col bg-white">
        {currentConversation ? (
          <>
            {/* CHAT HEADER */}
            <div className="p-4 border-b border-gray-300 bg-green-600 text-white flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  {currentConversation.name}
                </h2>

                <p className="text-xs text-green-100">
                  {currentConversation.number}
                </p>
              </div>

              <button
                onClick={fetchMessages}
                className="px-3 py-1 bg-white text-green-600 rounded text-sm font-medium hover:bg-green-50"
              >
                Refresh
              </button>
            </div>

            {/* ================= MESSAGES ================= */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 flex flex-col">
              {currentConversation.messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No messages
                </div>
              ) : (
                <>
                  {currentConversation.messages.map(
                    (msg, index) => {
                      console.log("MESSAGE =>", msg);

                      return (
                        <div
                          key={index}
                          className={`flex ${
                            msg.incoming
                              ? "justify-start"
                              : "justify-end"
                          }`}
                        >
                          <div
                            className={`max-w-xs px-4 py-2 rounded-lg shadow-sm ${
                              msg.incoming
                                ? "bg-green-100 text-gray-900 rounded-bl-none"
                                : "bg-green-600 text-white rounded-br-none"
                            }`}
                          >
                            {/* TEXT */}
                            {msg.text && (
                              <p className="text-sm break-words whitespace-pre-wrap">
                                {msg.text}
                              </p>
                            )}

                            {/* IMAGE */}
                            {msg.content_type ===
                              "image" &&
                              msg.media_url && (
                                <img
                                  src={msg.media_url}
                                  alt="Shared"
                                  className="rounded-lg mt-2"
                                  style={{
                                    maxWidth: "220px",
                                    maxHeight: "300px",
                                    objectFit: "cover",
                                  }}
                                />
                              )}

                            {/* VIDEO */}
                            {msg.content_type ===
                              "video" &&
                              msg.media_url && (
                                <video
                                  controls
                                  className="rounded-lg mt-2"
                                  style={{
                                    maxWidth: "220px",
                                    maxHeight: "300px",
                                  }}
                                >
                                  <source
                                    src={msg.media_url}
                                    type="video/mp4"
                                  />
                                </video>
                              )}

                            {/* AUDIO */}
                            {msg.content_type ===
                              "audio" &&
                              msg.media_url && (
                                <audio
                                  controls
                                  className="mt-2 w-48"
                                >
                                  <source
                                    src={msg.media_url}
                                    type="audio/mpeg"
                                  />
                                </audio>
                              )}

                            {/* EMPTY */}
                            {!msg.text &&
                              !msg.media_url && (
                                <p className="text-xs italic opacity-70">
                                  📎 Media file
                                </p>
                              )}

                            {/* TIME */}
                            <p
                              className={`text-xs mt-2 ${
                                msg.incoming
                                  ? "text-green-700"
                                  : "text-green-100"
                              }`}
                            >
                              {new Date(
                                msg.timestamp
                              ).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </p>
                          </div>
                        </div>
                      );
                    }
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* ================= INPUT ================= */}
            <div className="p-4 border-t border-gray-300 bg-white">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={
                    reply[selectedNumber] || ""
                  }
                  onChange={(e) =>
                    setReply((prev) => ({
                      ...prev,
                      [selectedNumber]:
                        e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      sendMessage(
                        selectedNumber
                      );
                    }
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-green-500 text-sm"
                />

                <button
                  onClick={() =>
                    sendMessage(selectedNumber)
                  }
                  className="bg-green-600 text-white px-6 py-2 rounded-full font-medium hover:bg-green-700 transition text-sm"
                >
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <p className="text-lg font-semibold mb-2">
                Select a conversation
              </p>

              <p className="text-sm">
                Choose from the list to start
                chatting
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}