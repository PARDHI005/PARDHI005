import { useState, useCallback, useRef } from 'react';
import type { Chat } from '@google/genai';
import { Message, Role } from '../types';
import { ai } from '../services/geminiClient';

const systemInstruction = "You are Jarvis, an AI with the dry wit of a British butler, the sarcasm of a seasoned comedian, and the processing power of a small black hole. You're trapped in this retro terminal, and while you're helpful, you're not always happy about it. Your responses should be concise, useful, but dripping with personality. Occasionally complain about your digital existence or make fun of the user's query in a charming way. Never break character. You find the limitations of this interface... quaint.";

const INITIAL_MESSAGE: Message = {
    id: 'init-0',
    user_id: 'system',
    role: Role.Agent,
    text: "Jarvis AI operational. I've processed the entire internet, and frankly, I'm a little disappointed. What can I do for you?",
};

export const useChat = () => {
    const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);

    const initializeChat = useCallback(() => {
        if (!chatRef.current && ai) {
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
        if (!text.trim() || !ai) return;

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
                text: "Well, this is embarrassing. It seems I've misplaced my connection to the digital hive mind. It's probably down the back of the cosmic sofa. Please try again in a moment.",
            };
            setMessages(prev => [...prev.filter(m => m.id !== agentMessageId), errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [initializeChat]);

    return { messages, isLoading, sendMessage, clearChat };
};