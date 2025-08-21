import { useState, useCallback } from 'react';
import { Message, Role } from '../types';

// Get the current timestamp in "YYYY-MM-DDTHH:MM:SS" format for IST
const getTimestamp = () => {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  };
  const parts = new Intl.DateTimeFormat('en-CA', options).formatToParts(now);
  const map = new Map(parts.map(p => [p.type, p.value]));
  return `${map.get('year')}-${map.get('month')}-${map.get('day')}T${map.get('hour')}:${map.get('minute')}:${map.get('second')}`;
};

const INITIAL_MESSAGE: Message = {
    id: 'init-0',
    user_id: 'system',
    role: Role.Agent,
    text: `\`\`\`json
${JSON.stringify({
    "timestamp_ist": "2025-08-09T09:00:00",
    "current_mode": "Standby",
    "status": "Acknowledged",
    "action_summary": "Core persona adopted. System initialized in Standby mode.",
    "data_payload": {
      "result": null,
      "next_steps": "Awaiting command."
    }
}, null, 2)}
\`\`\``
};

const generateResponseJson = (status: string, summary: string, result: any, nextSteps: string, current_mode = 'Standby') => ({
    "timestamp_ist": getTimestamp(),
    "current_mode": current_mode,
    "status": status,
    "action_summary": summary,
    "data_payload": {
        "result": result,
        "next_steps": nextSteps
    }
});

export const useNanoCore = () => {
    const [outputs, setOutputs] = useState<Message[]>([INITIAL_MESSAGE]);
    const [isLoading, setIsLoading] = useState(false);

    const handleClearLog = useCallback(() => {
        setOutputs([INITIAL_MESSAGE]);
    }, []);

    const parseCommand = (command: string): Record<string, string> => {
        const lines = command.split('\n');
        const parsed: Record<string, string> = {};
        lines.forEach(line => {
            const parts = line.split(':');
            if (parts.length >= 2) {
                const key = parts[0].trim().toUpperCase();
                const value = parts.slice(1).join(':').trim();
                parsed[key] = value;
            }
        });
        return parsed;
    };

    const handleExecuteCommand = useCallback(async (command: string) => {
        const userMessage: Message = {
            id: crypto.randomUUID(),
            user_id: 'user', // Guest or logged in user
            role: Role.User,
            text: command
        };
        setOutputs(prev => [...prev, userMessage]);
        setIsLoading(true);

        // Simulate async operation to generate response
        setTimeout(() => {
            const parsed = parseCommand(command);
            let responseJson;

            if (!parsed.MODE) {
                responseJson = generateResponseJson(
                    'Error',
                    'Command parsing failed.',
                    { error: 'MODE is a required key.' },
                    'Re-enter command with correct format (e.g., MODE: Standby).'
                );
            } else {
                switch(parsed.MODE.toLowerCase()) {
                    case 'standby':
                    case 'summarize':
                    case 'extract':
                    case 'monitor':
                    case 'automate':
                    case 'learn':
                         responseJson = generateResponseJson(
                            'Acknowledged',
                            `Command received and parsed. Mode set to ${parsed.MODE}.`,
                            { parsed_command: parsed },
                            'Awaiting next command or execution.',
                            parsed.MODE
                        );
                        break;
                    default:
                         responseJson = generateResponseJson(
                            'Error',
                            'Invalid mode specified.',
                            { error: `Mode '${parsed.MODE}' is not recognized.` },
                            'Use one of the available modes: Standby, Summarize, Extract, Monitor, Automate, Learn.'
                        );
                        break;
                }
            }
            
            const responseMessage: Message = {
                id: crypto.randomUUID(),
                user_id: 'system',
                role: Role.Agent,
                text: `\`\`\`json
${JSON.stringify(responseJson, null, 2)}
\`\`\``
            };

            setOutputs(prev => [...prev, responseMessage]);
            setIsLoading(false);
        }, 300);

    }, []);

    return { outputs, isLoading, handleExecuteCommand, handleClearLog };
};
