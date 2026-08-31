import re

with open('client/src/pages/FashionBuddy.tsx', 'r') as f:
    content = f.read()

start_marker = "{/* Chat Interface */}"
end_marker = "{/* Right Sidebar - Style Context */}"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

print(f"Start: {start_idx}, End: {end_idx}")

if start_idx != -1 and end_idx != -1:
    new_chat_ui = """{/* Chat Interface */}
          <div className="flex-1 bg-[#0a1518] rounded-3xl p-4 md:p-8 flex flex-col relative overflow-hidden border border-[#29484b]/50">
            {/* Slang Active Badge */}
            <div className="mb-6 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#061114] border border-[#29484b]/50 text-xs md:text-sm shadow-sm">
              <span className="font-bold text-[#dce8e1] flex items-center gap-1.5 whitespace-nowrap">
                <span className="bg-[#111c1d] px-1.5 py-0.5 rounded text-[10px]">{countryConfig.code}</span> {countryConfig.name} Slang Active
              </span>
              <span className="text-[#29484b] mx-1 hidden sm:inline">•</span>
              <span className="text-[#91a3a3] truncate hidden sm:inline">
                {countryConfig.hasSlang ? `Authentic street slang enabled (${countryConfig.slangExamples.slice(0, 4).join(", ")}, etc.)` : "Modern street fashion styling enabled"}
              </span>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto no-scrollbar pb-6 z-10 relative space-y-6">
              {messages.map((m, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={m.id}
                  className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`rounded-2xl p-4 md:p-5 max-w-[95%] md:max-w-[85%] w-full shadow-lg ${
                    m.role === "assistant" 
                      ? "bg-[#111c1d] border border-[#29484b]" 
                      : "bg-[#1a2628] border border-[#29484b]/50"
                  }`}>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3 text-xs font-mono">
                      {m.role === "assistant" ? (
                        <div className="flex items-center gap-2 text-[#dce8e1]">
                          <Bot className="w-4 h-4 text-[#86e6d8]" />
                          <span className="font-semibold tracking-wider text-xs">Fashion Buddy</span>
                          <span className="text-[#91a3a3] font-bold text-[10px]">{countryCode}</span>
                        </div>
                      ) : (
                        <div className="text-[#91a3a3]">{m.timestamp}</div>
                      )}
                      
                      {m.role === "assistant" ? (
                         <div className="text-[#91a3a3]">{m.timestamp}</div>
                      ) : (
                         <div className="flex items-center gap-2 text-[#dce8e1]">
                          <span className="font-semibold tracking-wider text-xs">You</span>
                          <User className="w-4 h-4 text-[#86e6d8]" />
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    {m.image && (
                      <div className="mb-3 rounded-xl overflow-hidden border border-[#29484b] max-w-[200px]">
                        <img src={m.image} alt="Upload" className="w-full h-auto object-cover" />
                      </div>
                    )}
                    <div className={`text-[#dce8e1] text-sm md:text-base leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'text-right' : ''}`}>
                      {m.content}
                    </div>

                    {/* Footer for Assistant */}
                    {m.role === "assistant" && (
                      <div className="mt-4 pt-3 border-t border-[#29484b]/50 flex items-center justify-between text-xs text-[#91a3a3]">
                        <button 
                          onClick={() => handleSpeak(m.content, m.id)}
                          className="flex items-center gap-1.5 hover:text-[#dce8e1] transition-colors font-medium"
                        >
                          {isSpeakingId === m.id ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          {isSpeakingId === m.id ? "Stop Advice" : "Listen Advice"}
                        </button>
                        <span className="uppercase tracking-widest font-mono text-[10px] hidden sm:inline">{countryCode} STREET STYLE</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                 <div className="flex w-full justify-start">
                   <div className="rounded-2xl p-5 w-[85%] bg-[#111c1d] border border-[#29484b] shadow-lg">
                     <div className="flex items-center gap-2 text-[#dce8e1] mb-3 text-xs font-mono">
                        <Bot className="w-4 h-4 text-[#86e6d8]" />
                        <span className="font-semibold tracking-wider text-xs">Fashion Buddy</span>
                     </div>
                     <div className="py-2">
                        <span className="flex space-x-1.5">
                          <span className="w-2 h-2 bg-[#86e6d8]/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                          <span className="w-2 h-2 bg-[#86e6d8]/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                          <span className="w-2 h-2 bg-[#86e6d8]/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                        </span>
                     </div>
                   </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            {messages.length <= 2 && (
              <div className="relative z-20 mb-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
                {starters.map((starter, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(starter)}
                    className="whitespace-nowrap text-xs md:text-sm px-4 py-2 rounded-full bg-[#111c1d] border border-[#29484b] text-[#dce8e1] hover:bg-[#29484b]/50 transition-colors shrink-0"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}
            
            {/* Input Area */}
            <div className="relative z-20">
              
              {/* Image Preview */}
              <AnimatePresence>
                {selectedImage && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="absolute -top-16 left-14 bg-[#111c1d] border border-[#29484b] p-2 rounded-xl flex items-center gap-3 shadow-lg">
                    <img src={selectedImage.data} className="w-10 h-10 rounded object-cover" />
                    <span className="text-xs text-[#dce8e1] truncate max-w-[100px]">{selectedImage.name}</span>
                    <button onClick={() => setSelectedImage(null)} className="text-[#91a3a3] hover:text-[#ff6b6b] transition-colors"><X className="w-4 h-4"/></button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Listening Indicator */}
              {isListening && (
                 <div className="absolute -top-10 left-16 text-[#86e6d8] text-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#86e6d8] animate-ping" /> Listening...
                 </div>
              )}

              <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageSelect} className="hidden" />
              
              <div className="flex items-center gap-2 md:gap-3">
                {/* Camera */}
                <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-[#29484b] bg-[#111c1d] hover:bg-[#29484b]/50 flex items-center justify-center text-[#91a3a3] hover:text-[#dce8e1] transition-colors shrink-0">
                  <Camera className="w-4 h-4 md:w-5 md:h-5" />
                </button>
                {/* Mic */}
                <button onClick={toggleListening} className={`w-10 h-10 md:w-12 md:h-12 rounded-full border flex items-center justify-center transition-colors shrink-0 ${isListening ? "border-[#86e6d8] bg-[#86e6d8]/20 text-[#86e6d8]" : "border-[#29484b] bg-[#111c1d] hover:bg-[#29484b]/50 text-[#91a3a3] hover:text-[#dce8e1]"}`}>
                  {isListening ? <MicOff className="w-4 h-4 md:w-5 md:h-5" /> : <Mic className="w-4 h-4 md:w-5 md:h-5" />}
                </button>
                
                {/* Text Input Pill */}
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder={`Ask in ${countryConfig.name} style (e.g. "${starters[0] || 'How should I style this?'}")`}
                    className="w-full h-10 md:h-12 bg-[#111c1d] border border-[#29484b] rounded-full pl-4 md:pl-5 pr-10 md:pr-12 text-[#dce8e1] placeholder:text-[#91a3a3]/70 focus:outline-none focus:border-[#86e6d8]/50 text-xs md:text-sm"
                  />
                  <button
                    onClick={() => handleSend()}
                    disabled={isLoading || (!input.trim() && !selectedImage)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 md:w-8 md:h-8 flex items-center justify-center text-[#86e6d8] hover:text-white transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Footer info */}
              <div className="flex items-center justify-between mt-3 px-1 md:px-2 text-[9px] md:text-[10px] text-[#91a3a3] font-mono">
                <div className="flex items-center gap-1"><span className="text-[#dce8e1] text-xs">💡</span> Tap Mic to speak, Camera to attach fit photos</div>
                <div>Slang: {countryConfig.name}</div>
              </div>

            </div>
          </div>
          
          {/* Right Sidebar - Style Context */}"""

    with open('client/src/pages/FashionBuddy.tsx', 'w') as f:
        f.write(content[:start_idx] + new_chat_ui + content[end_idx + len("{/* Right Sidebar - Style Context */}"):])
