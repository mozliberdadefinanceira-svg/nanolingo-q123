/** Class 1, Theme 1 (Cumprimentos): short practical teacher script, spoken by one voice (Sulafat). */
export const GREETINGS_TOPIC = "1.1";
export const isGreetingsTopic = (topicId: string) => topicId === GREETINGS_TOPIC;

type Line = { pt?: string; en?: string; after?: string };
/** Each word: Portuguese lead-in, the English expression on its own, then a short practical note. */
export const GREETINGS_TEACHING: Record<string, Line> = {
  "g1-hello": { pt: "A primeira coisa que vamos aprender é...", en: "Hello.", after: "Hello... é usado para dizer olá. É um cumprimento normal... para qualquer pessoa." },
  "g1-hi": { pt: "Temos também o...", en: "Hi.", after: "O Hi também é usado para cumprimentar... só que é mais informal que o Hello." },
  "g1-howareyou": { pt: "Para perguntar como a pessoa está... dizemos...", en: "How are you?", after: "Significa... como está?" },
  "g1-imgoodandyou": { pt: "Para responder que estás bem... e devolver a pergunta...", en: "I'm good, and you?", after: "Quer dizer... estou bem, e você?" },
  "g1-imgoodtoo": { pt: "Se tu também estás bem... respondes...", en: "I'm good too.", after: "Também estou bem. A palavra... too... quer dizer... também." },
  "g1-goodmorning": { pt: "De manhã... dizemos...", en: "Good morning.", after: "Bom dia." },
  "g1-goodafternoon": { pt: "À tarde...", en: "Good afternoon.", after: "Good afternoon... é usado para cumprimentar à tarde. Repara na palavra... afternoon... é ela que indica a tarde." },
  "g1-goodevening": { pt: "À noite, quando chegas...", en: "Good evening.", after: "Boa noite. Serve para cumprimentar ao chegar... não para te despedires." },
};

/** Pronunciation help only where a beginner actually struggles. */
export const GREETINGS_PRONUNCIATION: Record<string, string> = {
  "g1-howareyou": "Atenção à pronúncia. How e are juntam-se... háu-âr. E o you fica leve no fim.",
  "g1-goodafternoon": "Atenção à pronúncia de... afternoon. A força fica no fim... NÚN. E o r é suave.",
  "g1-goodevening": "Atenção à pronúncia de... evening. O i do início é longo... e o fim acaba em ng, sem um g separado.",
};
export const GREETINGS_REPEAT = "Agora repete... com calma.";
export const GREETINGS_INTRO = "Vais aprender a cumprimentar... perguntar como a pessoa está... e responder.";
export const GREETINGS_CONVERSATION_START = "Agora... uma pequena conversa.";
