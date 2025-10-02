const Alexa = require('ask-sdk-core');
const axios = require('axios');

const OPENAI_API_KEY = "YOUR_OPENAI_API_KEY"; // <-- ovde stavi svoj ključ

const ChatIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'ChatIntent';
    },
    async handle(handlerInput) {
        const userInput = handlerInput.requestEnvelope.request.intent.slots.any.value;

        try {
            const response = await axios.post("https://api.openai.com/v1/chat/completions", {
                model: "gpt-3.5-turbo",
                messages: [
                    { role: "system", content: "Ti si Jarvis, digitalni asistent kao u Iron Manu. Govoriš srpsko-hrvatski i pomažeš prijateljski." },
                    { role: "user", content: userInput }
                ],
                max_tokens: 200
            }, {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                }
            });

            const answer = response.data.choices[0].message.content;

            return handlerInput.responseBuilder
                .speak(answer)
                .reprompt("Želiš li još nešto, gospodine?")
                .getResponse();

        } catch (error) {
            console.error("OpenAI API greška:", error);
            return handlerInput.responseBuilder
                .speak("Izvini, imam problem da se povežem sa GPT-om.")
                .getResponse();
        }
    }
};

const LaunchRequestHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
    },
    handle(handlerInput) {
        return handlerInput.responseBuilder
            .speak("Pozdrav, ja sam Jarvis. Kako mogu da pomognem?")
            .reprompt("Možete me pitati bilo šta.")
            .getResponse();
    }
};

const HelpIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.HelpIntent';
    },
    handle(handlerInput) {
        return handlerInput.responseBuilder
            .speak("Recite nešto poput: Jarvis, objasni mi šta je Bitcoin, ili Jarvis, reci mi vic.")
            .reprompt("Šta želite da znate?")
            .getResponse();
    }
};

const CancelAndStopIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && (Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.CancelIntent'
                || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.StopIntent');
    },
    handle(handlerInput) {
        return handlerInput.responseBuilder
            .speak("Doviđenja, gospodine.")
            .getResponse();
    }
};

const ErrorHandler = {
    canHandle() {
        return true;
    },
    handle(handlerInput, error) {
        console.error(`Greška: ${error.message}`);
        return handlerInput.responseBuilder
            .speak("Došlo je do greške. Pokušajte ponovo.")
            .getResponse();
    }
};

exports.handler = Alexa.SkillBuilders.custom()
    .addRequestHandlers(
        LaunchRequestHandler,
        ChatIntentHandler,
        HelpIntentHandler,
        CancelAndStopIntentHandler
    )
    .addErrorHandlers(ErrorHandler)
    .lambda();
