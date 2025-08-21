
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import puppeteer from "https://deno.land/x/puppeteer@22.10.0/mod.ts";
import type { Page } from "https://deno.land/x/puppeteer@22.10.0/mod.ts";


const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// This function runs entirely inside page.evaluate. It finds elements, assigns them
// a unique selector for this run, and returns a descriptive string for each.
const inspectAndGetDetails = () => {
    const interactiveElements = document.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [role="button"], [role="link"]');
    
    const details = [];
    interactiveElements.forEach((el, index) => {
        const selectorId = `jarvis-el-${index}`;
        el.setAttribute('data-jarvis-selector', selectorId);

        const tagName = el.tagName.toLowerCase();
        const text = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 100);
        const selector = `[data-jarvis-selector="${selectorId}"]`;
        
        let parts = `Type: <${tagName}>, Selector: "${selector}"`;
        if (text) parts += `, Text: "${text}"`;
        
        if (tagName === 'a' && el.hasAttribute('href')) {
            parts += `, Href: "${el.getAttribute('href')}"`;
        }
        if (tagName === 'input') {
            const name = el.getAttribute('name');
            const value = el.getAttribute('value');
            if (name) parts += `, Name: "${name}"`;
            if (value) parts += `, Value: "${value}"`;
        }
        details.push(parts);
    });
    return details;
};

// This lightweight function just assigns selectors for the 'interact_with_page' tool.
const assignJarvisSelectors = async (page: Page) => {
    await page.evaluate(() => {
        const elements = document.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [role="button"], [role="link"]');
        elements.forEach((el, index) => {
            el.setAttribute('data-jarvis-selector', `jarvis-el-${index}`);
        });
    });
};


serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const { url, action, selector, text, toolName } = await req.json();

  if (!url || url === 'about:blank') {
    return new Response(JSON.stringify({ error: 'A valid URL is required to interact with a page.' }), {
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
    
    await page.setRequestInterception(true);
    page.on('request', (interceptedRequest) => {
        const resourceType = interceptedRequest.resourceType();
        if (['image', 'stylesheet', 'font', 'media'].includes(resourceType)) {
            interceptedRequest.abort();
        } else {
            interceptedRequest.continue();
        }
    });

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    // Logic for 'inspect_page_elements'
    if (toolName === 'inspect_page_elements') {
        const elementDetails = await page.evaluate(inspectAndGetDetails);
        const finalUrl = page.url();
        const domContent = `Interactive elements found on ${finalUrl}:\n\n${elementDetails.join('\n')}`;
        
        const responsePayload = { 
            domContent, 
            status: `Successfully inspected ${elementDetails.length} elements.` 
        };
        
        return new Response(JSON.stringify(responsePayload), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });
    }

    // Logic for 'interact_with_page'
    if (toolName === 'interact_with_page') {
        if (!action || !selector) throw new Error("Action and selector are required for 'interact_with_page'.");

        // Must assign selectors on the new page load so the chosen selector can be found.
        await assignJarvisSelectors(page);

        const targetElement = await page.$(selector);
        if (!targetElement) throw new Error(`Element not found with selector: "${selector}". Tip: Use 'inspect_page_elements' on the current page to get updated, valid selectors.`);

        let responsePayload: Record<string, any> = { success: true };

        if (action === 'click') {
            try {
                await Promise.race([
                    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 10000 }),
                    targetElement.click(),
                ]);
            } catch (e) {
                if (!e.message.includes('Timeout')) {
                    throw e; 
                }
            }
             const newUrl = page.url();
             responsePayload.newUrl = newUrl;
             responsePayload.status = `Successfully clicked element. New URL is ${newUrl}`;

        } else if (action === 'read') {
            responsePayload.textContent = await page.evaluate(el => (el.textContent || '').trim().replace(/\s+/g, ' '), targetElement);

        } else if (action === 'type') {
            if (typeof text !== 'string') throw new Error("The 'text' argument is required for the 'type' action.");
            await targetElement.type(text, { delay: 50 });
            responsePayload.status = `Successfully typed into element with selector: ${selector}.`;
        } else {
            throw new Error(`Unsupported action: '${action}'. Supported actions are 'click', 'read', 'type'.`);
        }
        
        return new Response(JSON.stringify(responsePayload), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200,
        });
    }

    throw new Error('Invalid tool name provided. Must be "inspect_page_elements" or "interact_with_page".');

  } catch (error) {
    console.error("Puppeteer Error:", error);
    let errorMessage = error.message;

    if (errorMessage.includes('net::ERR_NAME_NOT_RESOLVED') || errorMessage.includes('Unable to resolve host')) {
        try {
            errorMessage = `The domain name "${new URL(url).hostname}" could not be reached. This can happen if the domain is private, misspelled, or only accessible on a local network.`;
        } catch (_) {
            errorMessage = `The provided URL "${url}" is invalid and could not be reached.`;
        }
    } else if (errorMessage.includes('Timeout')) {
        errorMessage = `The page at "${url}" took too long to load and timed out after 30 seconds. The site may be slow or offline.`;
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
