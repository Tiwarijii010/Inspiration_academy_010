// config/gpt.js
import dotenv from 'dotenv';
dotenv.config(); // load env variables here

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default openai;
