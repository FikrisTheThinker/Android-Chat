
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Role } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async *streamChat(history: { role: Role; parts: { text: string }[] }[], message: string) {
    const chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `Anda adalah pakar pengembangan aplikasi Android (Kotlin/Java). 
        Tugas utama Anda adalah membantu pengguna membangun aplikasi chat Android menggunakan Gemini SDK.
        Selalu berikan saran kode yang bersih, mengikuti prinsip Material Design 3, dan jelaskan cara integrasi library dengan mudah.
        Gunakan Bahasa Indonesia yang santai namun profesional.`,
      }
    });

    const response = await chat.sendMessageStream({ message });
    
    for await (const chunk of response) {
      const c = chunk as GenerateContentResponse;
      yield c.text;
    }
  }
}

export const geminiService = new GeminiService();
