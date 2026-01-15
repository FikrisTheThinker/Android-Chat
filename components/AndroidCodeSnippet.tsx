
import React from 'react';

const AndroidCodeSnippet: React.FC = () => {
  const code = `// build.gradle (Module: app)
dependencies {
    implementation("com.google.ai.client.generativeai:generativeai:0.7.0")
}

// Android Code (Kotlin)
val generativeModel = GenerativeModel(
    modelName = "gemini-1.5-flash",
    apiKey = "YOUR_API_KEY"
)

suspend fun getChatResponse(prompt: String) {
    val chat = generativeModel.startChat()
    val response = chat.sendMessage(prompt)
    println(response.text)
}`;

  return (
    <div className="bg-slate-900 text-slate-300 p-4 rounded-2xl font-mono text-xs overflow-x-auto border border-slate-700 shadow-inner">
      <div className="flex items-center justify-between mb-2 text-slate-500 uppercase text-[10px] tracking-widest font-bold">
        <span>Kotlin - Android Studio</span>
        <i className="fas fa-copy cursor-pointer hover:text-white"></i>
      </div>
      <pre>{code}</pre>
    </div>
  );
};

export default AndroidCodeSnippet;
