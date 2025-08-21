import { Tool, Type } from '@google/genai';

export const tools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: 'web_search',
        description: 'Performs a web search to find information or URLs based on a user query. Returns a list of search results.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: {
              type: Type.STRING,
              description: 'The search query to find information about.',
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'load_url_in_browser',
        description: "Loads a URL into the app's main browser viewport for the user to see. Use this to display a webpage to the user.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            url: {
              type: Type.STRING,
              description: 'The fully qualified URL to load in the browser view.',
            },
          },
          required: ['url'],
        },
      },
       {
        name: 'inspect_page_elements',
        description: "Fetches and analyzes the DOM of the current page in the browser using a real browser engine (Puppeteer). This is the AI's 'vision'. It returns a simplified list of interactive elements and their CSS selectors, which can then be used with 'interact_with_page'. Use this first to understand what's on any page, especially JavaScript-heavy sites.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: 'interact_with_page',
        description: "Performs an action on a specific element on the current page using a real browser engine (Puppeteer). This is the AI's 'hands'.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                action: {
                    type: Type.STRING,
                    description: "The action to perform. Either 'click' (for buttons/links), 'read' (to get text content), or 'type' (to enter text into an input field).",
                },
                selector: {
                    type: Type.STRING,
                    description: "The CSS selector of the target element (e.g., 'button.primary', '#user-input', 'a[href=\"/login\"]').",
                },
                text: {
                    type: Type.STRING,
                    description: "The text to enter into the element. Required only for the 'type' action.",
                }
            },
            required: ['action', 'selector'],
        },
      },
      {
        name: 'read_url_content',
        description: 'Reads the text content of a given URL. Useful for summarizing articles or finding specific information on a webpage without displaying it.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                url: {
                    type: Type.STRING,
                    description: 'The URL to read the content from.',
                },
            },
            required: ['url'],
        },
      },
      {
        name: 'save_content_to_file',
        description: 'Saves the provided text content to a local file, triggering a download in the user\'s browser.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                filename: {
                    type: Type.STRING,
                    description: 'The name of the file to save (e.g., "summary.txt" or "research.md").',
                },
                content: {
                    type: Type.STRING,
                    description: 'The text content to be written to the file.',
                },
            },
            required: ['filename', 'content'],
        },
      },
      {
        name: 'task_complete',
        description: "Call this function ONLY when the user's entire request has been fully completed and all planned steps are done. This signals the end of the operation.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                final_summary: {
                    type: Type.STRING,
                    description: 'A concise, final summary of all actions taken and the overall result, presented to the user.',
                },
            },
            required: ['final_summary'],
        },
      }
    ],
  },
];
