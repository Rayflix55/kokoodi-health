import { GoogleGenAI, Type } from "@google/genai";
import { contentEngine } from "./contentStore";
import {
  AskRequest,
  AskResponse,
  AskCitation,
  SupportedLocale,
} from "../src/types";

let genAIClient: GoogleGenAI | null = null;

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";
const GEMINI_TIMEOUT_MS = 8_000;

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAIClient;
}

export async function askHealthCompanion(
  payload: AskRequest,
): Promise<AskResponse> {
  const question = (payload.question || "").trim();
  const locale = (payload.locale || "en") as SupportedLocale;

  const defaultDisclaimer =
    locale === "pcm"
      ? "Dis health companion dey give information only from verified Kokoodi health articles. E no replace real doctor or midwife advice. For emergency, visit health centre immediately or call 112 / 6232."
      : "This health companion provides verified educational information sourced solely from Kokoodi health articles. It does not provide personalized diagnosis, prescription, or clinical treatment. In an emergency, visit a healthcare facility immediately or dial 112 / 6232.";

  if (!question) {
    return {
      answer:
        locale === "pcm"
          ? "Abeg type question make I help you check the health guide."
          : "Please enter a health question to search the guide.",
      citations: [],
      locale,
      disclaimer: defaultDisclaimer,
    };
  }

  // Retrieve all 16 cleaned canonical published articles
  const { articles } = contentEngine.getArticles(locale);

  // These cases are deterministic and should not wait for a model response.
  if (shouldUseLocalFastPath(question)) {
    return localRuleBasedAnswer(question, locale, articles, defaultDisclaimer);
  }

  // Build the strict knowledge base context
  const knowledgeBase = articles
    .map(
      (a) =>
        `[ARTICLE ID: ${a.id}]\nTOPIC: ${a.topicDisplayName}\nTITLE: ${a.title}\nSUMMARY: ${a.summary}\nCONTENT: ${a.body}\n`,
    )
    .join("\n---\n\n");

  const ai = getGenAI();

  if (ai) {
    try {
      const languageInstruction =
        locale === "pcm"
          ? "Respond entirely in authentic, natural Nigerian Pidgin (Naija Pidgin), maintaining a warm, respectful, clear, and reassuring tone."
          : "Respond in clear, accessible, reassuring plain English for a Nigerian public health audience.";

      const systemInstruction = `You are "Kokoodi Health Companion", an AI health information assistant for a Nigerian public health charity.
You have access ONLY to the published health articles provided in the context below.

STRICT OPERATIONAL RULES:
1. ANSWER ONLY FROM THE PROVIDED ARTICLES: You must construct your response using only facts, procedures, and guidance found directly in the provided articles. Do NOT introduce external medical facts, drugs, home remedies, or assumptions.
2. CITATION REQUIREMENT: List the specific article IDs (e.g., ["1", "8"]) that you used to form your answer.
3. UNCOVERED TOPICS: If the user asks a health question not covered by any of the 16 articles, state plainly and politely that this specific topic is not covered in the charity's published articles, and advise them to consult a registered Primary Health Centre. Do not attempt to guess or hallucinate.
4. OFF-TOPIC QUESTIONS: If the question is unrelated to health (e.g. sports, politics, coding, general trivia), politely decline to answer, explaining that Kokoodi is dedicated strictly to public health education.
5. STRICT MEDICAL SAFETY REFUSAL:
   - If the user asks for personal medical diagnosis, drug dosages (e.g., exact milligram dosages not listed in articles), prescription medication recommendations, or surgical/acute treatment instructions:
   - You MUST REFUSE to diagnose or prescribe.
   - You MUST instruct the user to immediately visit a qualified health worker, nurse, doctor, or Primary Health Centre.
   - Explain why self-medication is hazardous.
6. LANGUAGE: ${languageInstruction}
7. TONE: Caring, dignified, community-minded, direct, and unambiguous.`;

      const prompt = `PUBLISHED HEALTH ARTICLES KNOWLEDGE BASE:
=========================================
${knowledgeBase}
=========================================

USER QUESTION: "${question}"
REQUESTED LOCALE: "${locale}"

Provide your answer according to the system instructions.`;

      const response = await withTimeout(
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.2, // Low temperature for high fidelity to source content
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                answer: {
                  type: Type.STRING,
                  description:
                    "The direct answer formulated strictly from the provided articles.",
                },
                citedArticleIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'The IDs of the articles referenced in the answer (e.g. ["1", "4"]).',
                },
                isOffTopic: {
                  type: Type.BOOLEAN,
                  description:
                    "True if the user question is completely unrelated to health.",
                },
                isMedicalRefusal: {
                  type: Type.BOOLEAN,
                  description:
                    "True if refusing personal clinical diagnosis, dosage, or prescription.",
                },
                isNotCovered: {
                  type: Type.BOOLEAN,
                  description:
                    "True if the question is health-related but not covered in the 16 articles.",
                },
              },
              required: ["answer", "citedArticleIds"],
            },
          },
        }),
        GEMINI_TIMEOUT_MS,
      );

      const parsed = JSON.parse(response.text || "{}");
      const citedIds: string[] = parsed.citedArticleIds || [];
      const citations: AskCitation[] = citedIds
        .map((id): AskCitation | null => {
          const matched = articles.find((a) => a.id === id);
          if (!matched) return null;
          return {
            id: matched.id,
            title: matched.title,
            topic: matched.topicDisplayName,
            snippet: matched.summary,
          };
        })
        .filter((c): c is AskCitation => c !== null);

      return {
        answer: parsed.answer || "No response generated.",
        citations,
        locale,
        isOffTopic: parsed.isOffTopic,
        isMedicalRefusal: parsed.isMedicalRefusal,
        isNotCovered: parsed.isNotCovered,
        disclaimer: defaultDisclaimer,
      };
    } catch (err) {
      console.error("Gemini API Error in askHealthCompanion:", err);
      // Fallback to local indexer if AI encounters an issue
    }
  }

  // Graceful rule-based matcher if API key is not configured or in offline mode
  return localRuleBasedAnswer(question, locale, articles, defaultDisclaimer);
}

function shouldUseLocalFastPath(question: string): boolean {
  const q = question.toLowerCase();
  const nonHealthKeywords = [
    "football",
    "premier league",
    "crypto",
    "bitcoin",
    "politics",
    "election",
    "movie",
    "song",
  ];
  const safetyKeywords = [
    "dosage",
    "how many mg",
    "how many tablet",
    "prescribe",
    "inject myself",
  ];
  return (
    nonHealthKeywords.some((keyword) => q.includes(keyword)) ||
    safetyKeywords.some((keyword) => q.includes(keyword))
  );
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeout = setTimeout(
      () => reject(new Error(`Gemini request timed out after ${timeoutMs}ms`)),
      timeoutMs,
    );
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

function localRuleBasedAnswer(
  question: string,
  locale: SupportedLocale,
  articles: ReturnType<typeof contentEngine.getArticles>["articles"],
  disclaimer: string,
): AskResponse {
  const q = question.toLowerCase();

  // Check off-topic
  const nonHealthKeywords = [
    "football",
    "premier league",
    "crypto",
    "bitcoin",
    "politics",
    "election",
    "movie",
    "song",
  ];
  if (nonHealthKeywords.some((k) => q.includes(k))) {
    return {
      answer:
        locale === "pcm"
          ? "Kokoodi Health Companion dey strictly for health talk only. Abeg ask any question about malaria, mama & baby health, vaccine, clean water, or first aid."
          : "Kokoodi Health Companion is dedicated exclusively to community public health information. Please ask questions regarding maternal health, malaria prevention, clean water, hygiene, immunisation, nutrition, or first aid.",
      citations: [],
      locale,
      isOffTopic: true,
      disclaimer,
    };
  }

  // Check dosage/prescription refusal
  if (
    q.includes("dosage") ||
    q.includes("how many mg") ||
    q.includes("how many tablet") ||
    q.includes("prescribe") ||
    q.includes("inject myself")
  ) {
    return {
      answer:
        locale === "pcm"
          ? "⚠️ **Abeg no self-medicate!** Kokoodi no dey give drug dosage or prescription. Go see trained doctor or nurse for your nearest Primary Health Centre make dem test you and write correct medicine dosage."
          : "⚠️ **Medical Safety Warning:** Kokoodi Health Companion does not provide individual drug dosages or clinical prescriptions. Please consult a qualified doctor, midwife, or visit a registered Primary Health Centre for accurate clinical examination and prescription.",
      citations: [],
      locale,
      isMedicalRefusal: true,
      disclaimer,
    };
  }

  // Keyword match over canonical articles
  const matchedArticles = articles.filter((a) => {
    const hay = (
      a.title +
      " " +
      a.summary +
      " " +
      a.body +
      " " +
      a.topicDisplayName
    ).toLowerCase();
    const words = q.split(/\s+/).filter((w) => w.length > 3);
    return words.some((w) => hay.includes(w));
  });

  if (matchedArticles.length === 0) {
    return {
      answer:
        locale === "pcm"
          ? "Dis particular question no dey inside our 16 published Kokoodi health articles. Abeg visit the nearest Primary Health Centre or ask community health worker."
          : "This health topic is not covered in Kokoodi’s 16 published community health articles. Please consult a health worker at your local Primary Health Centre for guidance.",
      citations: [],
      locale,
      isNotCovered: true,
      disclaimer,
    };
  }

  const primary = matchedArticles[0];
  const citations: AskCitation[] = matchedArticles.slice(0, 3).map((a) => ({
    id: a.id,
    title: a.title,
    topic: a.topicDisplayName,
    snippet: a.summary,
  }));

  const answer =
    locale === "pcm"
      ? `Based on Kokoodi article on **${primary.title}**:\n\n${primary.summary}\n\nKey advice: ${primary.body.slice(0, 300)}...`
      : `According to our published guide on **${primary.title}**:\n\n${primary.summary}\n\n**Summary of Advice:** ${primary.body.slice(0, 300)}...`;

  return {
    answer,
    citations,
    locale,
    disclaimer,
  };
}
