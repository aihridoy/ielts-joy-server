const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

exports.evaluateSpeaking = async (req, res) => {
  try {
    const { part, question, transcript, prepTime, responseTime } = req.body;

    if (!part || !question || !transcript) {
      return res.status(400).json({
        message: "Part, question and transcript are required",
      });
    }

    if (transcript.trim().split(/\s+/).length < 10) {
      return res.status(400).json({
        message: "Transcript too short to evaluate. Please speak more.",
      });
    }

    const prompt = buildPrompt({
      part,
      question,
      transcript,
      prepTime,
      responseTime,
    });

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const rawText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Strip markdown code fences if present
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    const feedback = JSON.parse(cleaned);

    res.status(200).json({ feedback });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return res.status(500).json({
        message: "Failed to parse AI response. Please try again.",
      });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const buildPrompt = ({
  part,
  question,
  transcript,
  prepTime,
  responseTime,
}) => {
  const partContext = {
    1: "IELTS Speaking Part 1 — familiar topics, short answers expected (2–3 sentences per question)",
    2: "IELTS Speaking Part 2 — individual long turn, student should speak for 1–2 minutes on a cue card topic",
    3: "IELTS Speaking Part 3 — two-way discussion, abstract and analytical responses expected",
  }[part];

  return `You are an expert IELTS examiner with 15 years of experience evaluating speaking tests. Evaluate the following IELTS Speaking response strictly and honestly.

CONTEXT:
- ${partContext}
- Question/Cue Card: "${question}"
- Student's transcript: "${transcript}"
${prepTime ? `- Preparation time used: ${prepTime} seconds` : ""}
${responseTime ? `- Response duration: ${responseTime} seconds` : ""}

EVALUATION CRITERIA (use official IELTS band descriptors):
1. Fluency & Coherence (FC): Flow of speech, logical sequencing, use of cohesive devices, absence of excessive hesitation
2. Lexical Resource (LR): Range and accuracy of vocabulary, use of collocations and idiomatic language
3. Grammatical Range & Accuracy (GRA): Range of grammatical structures, frequency and impact of errors
4. Pronunciation (P): Clarity, stress, intonation, intelligibility (evaluate based on transcript patterns — note this is text-based so focus on word choice complexity as a pronunciation proxy)

IMPORTANT INSTRUCTIONS:
- Be honest and strict — do not over-inflate scores
- Band scores must be realistic: most learners score between 4.5 and 7.0
- If the transcript is very short for the part type, penalize Fluency significantly
- Each band score must be a number with .5 increments (e.g. 5.0, 5.5, 6.0)
- Overall band is the average of the four criteria rounded to nearest .5
- Provide 2–3 specific strengths with exact examples from the transcript
- Provide 2–3 specific improvement points with concrete suggestions
- Write a model answer of appropriate length for this part type
- The model answer should be natural, fluent, and band 7.0+ level

Respond ONLY with a valid JSON object. No preamble, no markdown, no explanation outside the JSON:

{
  "overallBand": 6.0,
  "fluencyCoherence": 6.0,
  "lexicalResource": 5.5,
  "grammaticalRange": 6.0,
  "pronunciation": 6.0,
  "strengths": [
    "specific strength with example from transcript",
    "specific strength with example from transcript"
  ],
  "improvements": [
    "specific improvement point with concrete suggestion",
    "specific improvement point with concrete suggestion"
  ],
  "modelAnswer": "A natural, fluent model answer for this question at band 7+ level..."
}`;
};
