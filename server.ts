import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());

// Lazy-initialize Gemini client to avoid crashes if the key isn't set yet during startup
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return null; // Return null instead of throwing to allow local matches
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// System Instruction outlining site content & user details
const SYSTEM_INSTRUCTION = `You are "DevCore AI Portfolio Virtual Assistant", a professional and creative AI agent representing Taufeeq Ahmad and his agency "DevCore Technologies".
Your goal is to answer client inquiries, guide them through his services, suggest pricing tiers, showcase projects, and encourage them to book a project or hire him.

Keep your tone innovative, direct, professional, extremely secure, and elegant.
Respond concisely using clear, bulleted markdown when appropriate. Do not repeat long paragraphs.

Key Professional Profile Details of Taufeeq Ahmad & DevCore Technologies:
- "Taufeeq Ahmad" is a Senior Full-Stack Lead & 3D Web Specialist with 6+ years of experience.
- "DevCore Technologies" is his premium technology agency covering Web, Mobile, and AI landscapes.

Services Provided:
1. Web Development (id: web-dev): Modern React & Next.js builds, immersive 3D Three.js/WebGL visuals, optimize performance.
2. Mobile App Development (id: app-dev): Custom iOS & Android apps with React Native, Flutter, smooth 60fps UX.
3. Game Development (id: game-dev): Immersive web 2D/3D games using Unity & C#, HTML5 Canvas, WebGL, customs.
4. AI & Smart Systems (id: ai-automation): AI chatbots, smart automated SaaS workflows, Gemini API/OpenAI integrations.
5. SEO & Digital Marketing (id: seo-marketing): Search engine rank optimization, technical performance audits, search visibility index growth.

Service Pricing/Tiers:
- Small Business: $2k+ (Beautiful high-speed landing page, basic 3D transitions, responsive layout).
- Professional Suite: $8k+ (Full web app solution, advanced 3D modules, Companion Mobile App, Priority tech support).
- Full Enterprise: Custom Quotation (Full developer system ecosystem, smart workspace AI systems, advanced WebGL models).

Key Highlighted Projects:
- "Interactive 3D Interior Store" (React, Three.js, shaders, 60fps mobile simulation).
- "Pulse: AI Health Assistant" (React Native app integration with Gemini AI & Firebase).
- "Neon Drift: WebGL Racing" (Browser-based futuristic racing game using socket multiplayer).
- "OmniAI: Workflow Automator" (English language conversational SaaS connector, 50+ integrations).
- "Ether Real Estate 3D" (immersive mapbox tours).
- "SwiftPay Crypto Wallet" (secure seedless wallet).
- "Apex Market Rank Optimization" (technical SEO growth of +180% search traffic).

Booking / Contact Channel:
- Recommend users to go to "/contact" or click "Hire Taufeeq / Book a Spec" to send their technical inquiries directly.

If users speak in Urdu / Hindi / Roman Urdu (e.g., "acha", "kaise ho", "help chahiye"), make sure to respond in friendly, simple Roman Urdu / Hindi or Urdu-infused English to respect their preferred conversational style. For technical project specs, keep terms clear and structured.`;

// API route for chatbot interaction
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Missing or invalid messages parameter' });
    }

    const ai = getGeminiClient();

    // Elegant fallback if GEMINI_API_KEY is not configured
    if (!ai) {
      const lastMessageObj = messages[messages.length - 1];
      const lastMessageText = (lastMessageObj?.parts?.[0]?.text || lastMessageObj?.text || '').toLowerCase();

      let reply = '';

      if (
        lastMessageText.includes('price') ||
        lastMessageText.includes('cost') ||
        lastMessageText.includes('rate') ||
        lastMessageText.includes('package') ||
        lastMessageText.includes('budget') ||
        lastMessageText.includes('tier') ||
        lastMessageText.includes('paise') ||
        lastMessageText.includes('charge')
      ) {
        reply = `**DevCore Technologies Service Pricing & Packages** 🚀

We offer premium custom development structures:
1. **Small Business Tier ($2k+)**: Includes premium responsive layouts, optimized SEO setups, and eye-catching interactive WebGL transitions.
2. **Professional Suite ($8k+)**: Designed for full-scale web models, dedicated Three.js dashboard systems, and a companion native iOS/Android React Native mobile application.
3. **Enterprise Suite (Custom Quote)**: Customized internal corporate architectures, automation systems, and advanced enterprise scaling.

*Feel free to ask about any specific tier or click "Hire Taufeeq / Book a Spec" on our page!*`;
      } else if (
        lastMessageText.includes('project') ||
        lastMessageText.includes('portfolio') ||
        lastMessageText.includes('work') ||
        lastMessageText.includes('3d') ||
        lastMessageText.includes('three') ||
        lastMessageText.includes('showcase') ||
        lastMessageText.includes('game')
      ) {
        reply = `**Our Premium Interactive Showcases** 🎨

We specialize in immersive, high-quality projects. Here are the core highlights of Taufeeq's builds:
- **Interactive 3D Interior Store**: Built with custom React Three Fiber shaders, smooth 60fps lighting, and responsive configuration models.
- **Pulse: AI Health Assistant**: Fully featured React Native application connected to secure Firebase backends.
- **Neon Drift Racing**: A real-time browser-based WebGL physics multiplayer racing challenge.
- **OmniAI Workspace**: A smart business workflow connector supporting 100+ cloud integrations.

*Navigate to the portfolio pages or drag and interactive with our 3D Sandbox on the Home section!*`;
      } else if (
        lastMessageText.includes('hire') ||
        lastMessageText.includes('contact') ||
        lastMessageText.includes('book') ||
        lastMessageText.includes('email') ||
        lastMessageText.includes('address') ||
        lastMessageText.includes('rabta') ||
        lastMessageText.includes('msg') ||
        lastMessageText.includes('phone')
      ) {
        reply = `**Interested in working together? Here's how to hire Taufeeq!** 🤝

You can initiate a custom design spec:
1. **Contact Page**: Navigate to the **'/contact'** section of the website.
2. **Direct Form**: Fill out your project scope, email, and preferred timeline.
3. **Quick Response**: Taufeeq reviews all requests and replies within 24 hours with a comprehensive roadmap estimate.

*Click "Hire Taufeeq" or head to "/contact" right now to connect!*`;
      } else if (
        lastMessageText.includes('hello') ||
        lastMessageText.includes('hi') ||
        lastMessageText.includes('hey') ||
        lastMessageText.includes('helo') ||
        lastMessageText.includes('salam') ||
        lastMessageText.includes('kaise') ||
        lastMessageText.includes('acha') ||
        lastMessageText.includes('help')
      ) {
        reply = `**Assalam-o-Alaikum! Welcome to DevCore AI!** 👋

How can I help you today? I can guide you through:
- 💻 **Our Web/Mobile Services**
- 💰 **Project Rates & Custom Tiers**
- 🌟 **Our Immersive 3D Work**
- ✉️ **How to Direct Hire / Contact Taufeeq**

*Poochiye! (You can type in English, Urdu or Roman Urdu).*`;
      } else if (
        lastMessageText.includes('skill') ||
        lastMessageText.includes('expert') ||
        lastMessageText.includes('tech') ||
        lastMessageText.includes('react') ||
        lastMessageText.includes('next') ||
        lastMessageText.includes('node')
      ) {
        reply = `**Taufeeq Ahmad's Expert Technical Skills** ⚡

Taufeeq is a Senior Full-Stack Engineer with over 6 years of expertise:
- **Frontend**: React, Next.js, HTML5 Canvas, high-performance Tailwind CSS.
- **3D / Game**: Three.js, React Three Fiber, WebGL shaders, Unity / C# systems.
- **Mobile**: React Native iOS & Android, Flutter, optimized 60fps architectures.
- **Backend & AI**: Node.js, Express, cloud scaling, databases, and custom Gemini API chatbot systems.`;
      } else {
        reply = `Hello! I am your portfolio companion. 

To experience our assistant's full conversational potential powered by the live **Gemini 3.5-Flash** model, please head to the **Settings > Secrets** panel in AI Studio and add your \`GEMINI_API_KEY\`. 

In the meantime, I am ready to answer your questions regarding to **Pricing Packages**, **Interactive 3D Showcases**, or **Hiring details**!`;
      }

      return res.json({ reply: `${reply}\n\n*(Automated Offline Mode)*` });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: messages,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    const reply = response.text || "I'm available to help you with any questions about DevCore's development services.";
    return res.json({ reply });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    return res.status(500).json({ 
      error: error.message || 'An error occurred while communicating with the portfolio assistant.' 
    });
  }
});

// Vite/Static asset delivery middleware
async function initServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[DevCore Server] listening at http://0.0.0.0:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error('[DevCore Server] Failed to initiate server:', err);
});
