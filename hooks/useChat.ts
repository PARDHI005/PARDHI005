import { useState, useCallback, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Message, Role } from '../types';

const apiKey = process.env.API_KEY;
if (!apiKey) {
    console.warn("API_KEY environment variable not set. The application may not function as expected.");
}
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const systemInstruction = "You are Jarvis, a witty, helpful, and slightly sarcastic AI assistant. You are not just a tool; you have a personality. Keep your responses concise and to the point, but don't be afraid to show some character. You are integrated into a cool, futuristic terminal interface.";

const INITIAL_MESSAGE: Message = {
    id: 'init-0',
    user_id: 'system',
    role: Role.Agent,
    text: "Jarvis AI online. Ready for your query.",
};

export const useChat = () => {
    const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);

    const initializeChat = useCallback(() => {
        if (!chatRef.current) {
            chatRef.current = ai.chats.create({
                model: 'gemini-2.5-flash',
                history: [],
                config: {
                    systemInstruction: systemInstruction,
                },
            });
        }
    }, []);

    const clearChat = useCallback(() => {
        setMessages([INITIAL_MESSAGE]);
        chatRef.current = null; // Reset chat session
    }, []);

    const sendMessage = useCallback(async (text: string) => {
        if (!text.trim()) return;

        initializeChat();
        if (!chatRef.current) return;

        const userMessage: Message = {
            id: crypto.randomUUID(),
            user_id: 'user',
            role: Role.User,
            text,
        };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        const agentMessageId = crypto.randomUUID();
        setMessages(prev => [
            ...prev,
            { id: agentMessageId, user_id: 'system', role: Role.Agent, text: '' },
        ]);

        try {
            const stream = await chatRef.current.sendMessageStream({ message: text });
            let fullResponse = '';

            for await (const chunk of stream) {
                fullResponse += chunk.text;
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === agentMessageId ? { ...msg, text: fullResponse } : msg
                    )
                );
            }
        } catch (error) {
            console.error("Gemini API Error:", error);
            const errorMessage: Message = {
                id: crypto.randomUUID(),
                user_id: 'system',
                role: Role.Agent,
                text: 'My apologies, I seem to be having some trouble connecting to my core processes. Please try again later.',
            };
            setMessages(prev => [...prev.filter(m => m.id !== agentMessageId), errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [initializeChat]);

    return { messages, isLoading, sendMessage, clearChat };
};
