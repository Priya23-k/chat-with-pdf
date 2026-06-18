export default function ChatLoading() {
  return (
    <div className="flex justify-start">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl rounded-tl-none p-4 max-w-[70%] shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
          </div>
          <span className="text-sm text-gray-500 font-medium">AI is thinking...</span>
        </div>
        
        {/* Simulated text lines */}
        <div className="space-y-2">
          <div className="h-2 bg-gradient-to-r from-blue-200 to-indigo-200 rounded-full w-3/4 animate-pulse"></div>
          <div className="h-2 bg-gradient-to-r from-blue-200 to-indigo-200 rounded-full w-1/2 animate-pulse" style={{ animationDelay: "0.2s" }}></div>
          <div className="h-2 bg-gradient-to-r from-blue-200 to-indigo-200 rounded-full w-2/3 animate-pulse" style={{ animationDelay: "0.4s" }}></div>
        </div>
      </div>
    </div>
  );
}