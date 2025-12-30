<div align="center">

# Agentic यूट्यूब अपलोडर

AI संचालित वेब एजेंट जो आपके लोकल वीडियो या Google Drive लिंक से सीधे YouTube चैनल पर अपलोड करता है, साथ ही आकर्षक हिंदी शीर्षक और विवरण तैयार करता है।

</div>

## विशेषताएं

- 🎯 Google Drive या लोकल फ़ाइल से एक-क्लिक अपलोड
- 🤖 OpenAI से ऑटो-जनरेटेड शीर्षक, विवरण और टैग्स (हिंदी/हिंग्लिश सपोर्ट)
- 🗓️ तुरंत या शेड्यूल्ड पब्लिश (`publishAt`) सपोर्ट
- 📋 अपलोड लॉग और मेटाडेटा प्रीव्यू
- ⚙️ Vercel Edge संगत Next.js 14 + App Router

## इंस्टॉलेशन

```bash
npm install
```

## वातावरण परिवर्तनीय

`.env.local` फाइल बनाएं (उदाहरण `.env.example` देखें) और निम्न मान सेट करें:

- `OPENAI_API_KEY` – OpenAI API कुंजी (Responses API सक्षम हो)
- `YOUTUBE_CLIENT_ID` और `YOUTUBE_CLIENT_SECRET` – Google Cloud OAuth2 वेब क्लाइंट से
- `YOUTUBE_REFRESH_TOKEN` – YouTube Data API v3 अपलोड स्कोप के साथ रिफ्रेश टोकन
- `NEXT_PUBLIC_APP_URL` – लोकल या प्रोडक्शन बेस URL (उदा. `http://localhost:3000`)

## डेवलपमेंट

```bash
npm run dev
```

एप को देखने के लिए [http://localhost:3000](http://localhost:3000) खोलें।

## प्रोडक्शन बिल्ड

```bash
npm run build
npm start
```

## Vercel पर डिप्लॉयमेंट

परियोजना `vercel` CLI के साथ तैयार है। सुनिश्चित करें कि आवश्यक env vars Vercel प्रोजेक्ट में परिनियोजित हों।

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-fc4845d1
```

## YouTube OAuth सेटअप

1. [Google Cloud Console](https://console.cloud.google.com/) में वेब OAuth क्लाइंट बनाएं।
2. `https://developers.google.com/oauthplayground` के माध्यम से `https://www.googleapis.com/auth/youtube.upload` स्कोप के साथ ऑथराइज़ करें और रिफ्रेश टोकन प्राप्त करें।
3. प्राप्त क्लाइंट आईडी, सीक्रेट और रिफ्रेश टोकन `.env.local` में जोड़ें।

## लाइसेंस

यह परियोजना MIT लाइसेंस के अंतर्गत है। विवरण के लिए `LICENSE` जोड़ें या अपनी आवश्यकतानुसार अपडेट करें।
