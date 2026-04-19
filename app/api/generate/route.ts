import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { departureTz, arrivalTz, flightDuration, direction } = await req.json();
    const prompt = `You are a sleep science and travel wellness expert. Create a comprehensive jet lag management protocol.

Flight Details:
- Departure Timezone: ${departureTz}
- Arrival Timezone: ${arrivalTz}
- Flight Duration: ${flightDuration} hours
- Direction: ${direction}

Please provide:
1. Pre-flight adjustment schedule (days before departure)
2. In-flight protocol (during the ${flightDuration}-hour flight)
3. Immediate arrival plan (first 24-48 hours)
4. Full recovery timeline (days to feel normal)
5. Light exposure schedule (when to seek/avoid sunlight for ${direction} travel)
6. Meal timing recommendations
7. Sleep strategy and melatonin suggestions if appropriate
8. Warning signs that jet lag is affecting you seriously

Use a clear day-by-day or time-based format.`;

    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
