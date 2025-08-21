
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import puppeteer from "https://deno.land/x/puppeteer@22.10.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const { query } = await req.json();

  if (!query) {
    return new Response(JSON.stringify({ error: 'Query is required.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
    });
  }

  let browser = null;
  try {
    browser = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--no-zygote',
            '--single-process'
        ],
    });
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

    // Use DuckDuckGo which is generally more scraper-friendly
    await page.goto(`https://duckduckgo.com/?q=${encodeURIComponent(query)}&ia=web`, { waitUntil: 'domcontentloaded' });
    
    // Wait for search results to be present using a reliable selector
    await page.waitForSelector('article[id^="r1-"]', { timeout: 10000 });

    const results = await page.evaluate(() => {
        const resultNodes = document.querySelectorAll('article[id^="r1-"]');
        
        return Array.from(resultNodes).slice(0, 5).map(node => {
            const linkEl = node.querySelector('a[data-testid="result-title-a"]');
            const snippetEl = node.querySelector('[data-testid="result-snippet"]');

            const title = linkEl ? (linkEl.querySelector('span') as HTMLElement)?.innerText ?? 'No Title Found' : 'No Title Found';
            const href = linkEl ? (linkEl as HTMLAnchorElement).href : 'No Link Found';
            const snippet = snippetEl ? (snippetEl as HTMLElement).innerText : 'No Snippet Found';
            
            return { title, href, snippet };
        });
    });

    return new Response(JSON.stringify({ results }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
    });

  } catch (error) {
    console.error("Puppeteer Web Search Error:", error);
    let errorMessage = error.message;

    if (errorMessage.includes('Timeout')) {
        errorMessage = `Searching for "${query}" timed out. The search engine might be slow or blocking requests.`;
    }

    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  } finally {
      if (browser) {
          await browser.close();
      }
  }
});
