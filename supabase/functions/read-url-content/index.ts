
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { DOMParser } from "https://deno.land/x/deno_dom/deno-dom-wasm.ts";

// Define CORS headers to allow requests from any origin
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { url } = await req.json();

    if (!url) {
        return new Response(JSON.stringify({ error: 'URL is required' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        });
    }

    // Fetch content from the provided URL, pretending to be Googlebot to bypass some bot blocks
    const response = await fetch(url, {
        headers: { 
            'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' 
        }
    });

    if (!response.ok) {
      throw new Error(`Fetch failed with status ${response.status}. The site may be down or blocking requests.`);
    }

    const html = await response.text();
    
    // Parse the HTML using deno-dom
    const doc = new DOMParser().parseFromString(html, "text/html");
    if (!doc) {
        throw new Error('Failed to parse HTML document.');
    }

    // Remove common non-content elements to clean up the text
    doc.querySelectorAll('script, style, nav, footer, aside, header, form, button, [role="navigation"], [role="banner"], [role="contentinfo"], [role="complementary"], [aria-hidden="true"]').forEach(el => el.remove());
    
    let content = doc.body?.textContent || '';
    
    // Clean up extra whitespace
    content = content.replace(/\s\s+/g, ' ').trim();
    
    if (content.length === 0) {
        return new Response(JSON.stringify({ content: 'Could not extract meaningful content from the page.' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });
    }

    // Return a snippet to avoid overwhelming the model's context window
    const snippet = content.slice(0, 5000); 
    
    return new Response(JSON.stringify({ content: snippet }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
