# Asistente de ortografía: backend

API con NestJS que corrige textos en español usando la API de OpenAI. Devuelve una puntuación, la lista de errores y un mensaje. El frontend está en `REACT-frontend--APP-Assistance-AI-OPEAN-AI`.

## Puesta en marcha

```bash
npm install
cp .env.example .env      # añade tu OPENAI_API_KEY
npm run start:dev
```

## Uso

```bash
curl -X POST localhost:3000/gtp/orthography-check \
  -H 'Content-Type: application/json' -d '{"prompt":"ola, como estas"}'
```

```json
{ "userScore": 70, "errors": ["ola -> hola", "estas -> estás"], "message": "¡Casi perfecto!" }
```

## Pruebas

`npm test` (no llama a OpenAI).
