import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const HOST = process.env.HOST || '127.0.0.1';

  // Increase payload limit to handle high-resolution image uploads
  app.use(express.json({ limit: '15mb' }));

  // Initialize Gemini client on the server-side with proper telemetric header
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey
    ? new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

  // ----------------------------------------------------
  // SERVER ENDPOINT: Parse handwritten photo ledger
  // ----------------------------------------------------
  app.post('/api/gemini/parse-ledger', async (req, res) => {
    try {
      if (!ai) {
        return res.status(500).json({
          error: 'Gemini API Key is not configured on the server settings.',
        });
      }

      const { image, mimeType } = req.body;
      if (!image || !mimeType) {
        return res.status(400).json({
          error: 'Missing base64 image or mimeType in request body.',
        });
      }

      const systemInstruction = `
You are an expert Indonesian retail shop POS ledger extractor. 
Your task is to analyze the uploaded photograph of a handwritten notebook ledger (which records customers and their credit purchases or debts).

First, understand the Price list (Daftar Harga):
- Dji Sam Soe: Rp 23.000 (if you see a purchase of Rp 46.000, it is 2x Dji Sam Soe)
- Djarum 76: Rp 18.000 (if you see Rp 18.000, it is 1x Djarum 76)
- Djam Cklat: Rp 19.000 (if you see Rp 19.000, it is 1x Djam Cklat)
- 234 Silver: Rp 19.000 (if you see Rp 19.000, it is 1x 234 Silver)
- Djm Super: Rp 28.000 (if you see Rp 28.000, it is 1x Djm Super)
- Magnum Fl: Rp 29.000 (if you see Rp 29.000, it is 1x Magnum Fl)
- Marlboro: Rp 41.000 (if you see Rp 41.000, it is 1x Marlboro)
- Kopi: Rp 2.500 (if you see Rp 2.500, it is 1x Kopi)

Now look at the columns on the page:
1. Column Headers represent Customer Names (e.g. Hadi/Haddi, Asep, Ferry, Opik, Maris).
2. Numbers written vertically in each customer's column represent the transaction/purchase amounts.
3. For each customer name listed at the top of a column, extract all amounts written in that column.
4. For each amount, match it to the products from the Price list above (e.g., 46000 -> 2 x Dji Sam Soe, 18000 -> 1 x Djarum 76, 2500 -> 1 x Kopi, etc.).
5. If an amount doesn't match perfectly, label the product as "Rokok/Kopi/Lainnya" or "Kebutuhan Ritel" with the corresponding amount.
6. Return the extracted data in a structured JSON schema mapping each customer to their list of transactions/debts and the total aggregate debt.
`;

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: image,
        },
      };

      const prompt = `Extract all customer columns, their items bought (and prices), and calculate totalDebt. Look for columns like Hadi, Asep, Ferry, Opik, Maris. Match numbers to cigarette (Rokok) and coffee (Kopi) prices from the price list: Dji Sam Soe (23.000), Djarum 76 (18.000), Djam Cklat / 234 Silver (19.000), Djm Super (28.000), Magnum Fl (29.000), Marlboro (41.000), Kopi (2.500). If you see 7500, it is 3x Kopi or similar. Return structured JSON data.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [imagePart, { text: prompt }],
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              customers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: {
                      type: Type.STRING,
                      description: 'The name of the customer found at the top of the column.',
                    },
                    items: {
                      type: Type.ARRAY,
                      description: 'The list of items corresponding to the numbers written in their column.',
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          productName: {
                            type: Type.STRING,
                            description: 'Name of product matched from the price list (e.g., Rokok Dji Sam Soe, Rokok Djarum 76, Kopi, etc.).',
                          },
                          quantity: {
                            type: Type.INTEGER,
                            description: 'Quantity of the item.',
                          },
                          price: {
                            type: Type.INTEGER,
                            description: 'Price per unit.',
                          },
                          total: {
                            type: Type.INTEGER,
                            description: 'Total price (quantity * price).',
                          },
                        },
                        required: ['productName', 'quantity', 'price', 'total'],
                      },
                    },
                    totalDebt: {
                      type: Type.INTEGER,
                      description: 'Sum total of all items in their column.',
                    },
                  },
                  required: ['name', 'items', 'totalDebt'],
                },
              },
            },
            required: ['customers'],
          },
        },
      });

      const textOutput = response.text;
      if (!textOutput) {
        throw new Error('Empty response from Gemini AI Model.');
      }

      const parsedData = JSON.parse(textOutput.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error('Error in parse-ledger API:', error);
      res.status(500).json({ error: error?.message || 'Failed to analyze ledger photo.' });
    }
  });

  // ----------------------------------------------------
  // VITE DEV SERVER OR STATIC PROD ROUTING
  // ----------------------------------------------------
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

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
}

startServer();
