# Amar AI Organizer — ব্যক্তিগত AI অ্যাকাউন্ট ম্যানেজার

এই প্রজেক্টটি ছবির মতো একটি ব্যক্তিগত dashboard: AI ওয়েবসাইটের লিংক ও আলাদা অ্যাকাউন্টের নাম সংরক্ষণ, খোঁজা, Open করা এবং নিজের prompt library রাখা।

## কী আছে
- Responsive dashboard: মোবাইল ও কম্পিউটার
- Muse / Claude / ChatGPT / Gemini / Other ক্যাটাগরি
- অ্যাকাউন্ট যোগ, এডিট, ডিলিট ও সার্চ
- AI সাইট নতুন ট্যাবে খোলা
- Prompt library: যোগ, এডিট, কপি ও ডিলিট
- LocalStorage-এ তথ্য রাখা; কোনো backend/API key দরকার নেই

## সীমাবদ্ধতা ও নিরাপত্তা
- এটি AI মডেল চালায় না; শুধু AI সাইটের shortcut ও prompt manager।
- তথ্য এই ব্রাউজারের LocalStorage-এ থাকে। অন্য ডিভাইস বা অন্য browser-এ নিজে থেকে sync হবে না।
- Browser data clear করলে সংরক্ষিত তথ্য হারাতে পারে। মাঝে মাঝে export/backup ফিচার যোগ করা যেতে পারে।
- পাসওয়ার্ড, API key বা recovery code কখনও URL/note-এ লিখবে না।
- Vercel-এ deploy করলে লিংক যার কাছে থাকবে, সে পেজ দেখতে পারবে। ব্যক্তিগত তথ্য রাখলে access control যোগ না করা পর্যন্ত সংবেদনশীল তথ্য রেখো না।

## লোকাল কম্পিউটারে চালানো
1. Node.js LTS ইনস্টল করো: https://nodejs.org/
2. এই ZIP extract করো।
3. project folder-এর ভেতর terminal/command prompt খোলো।
4. চালাও:

```bash
npm install
npm run dev
```

5. terminal-এ যে local URL দেখাবে (সাধারণত http://localhost:5173), browser-এ খোলো।

Production build যাচাই:

```bash
npm run build
```

## বিনামূল্যে Vercel-এ deploy
1. GitHub-এ account খোলো: https://github.com/
2. ZIP extract করে project files-গুলো একটি নতুন GitHub repository-তে upload করো। `package.json`, `index.html`, `src/` থাকবে।
3. https://vercel.com/ এ GitHub দিয়ে sign in করো।
4. **Add New → Project** নির্বাচন করে repository Import করো।
5. Framework হিসেবে Vite ধরা না পড়লে Vite নির্বাচন করো।
6. Build Command: `npm run build`
7. Output Directory: `dist`
8. Deploy চাপো। Deploy শেষ হলে Vercel একটি URL দেবে।
9. ভবিষ্যতে GitHub-এ পরিবর্তন push করলে Vercel আবার deploy করবে।

## বিনামূল্যে Netlify-এ বিকল্প
- https://app.netlify.com/ এ GitHub repo import করো।
- Build command: `npm run build`
- Publish directory: `dist`

## নতুন AI লিংক যোগ
Dashboard-এ **Add account** → নাম, provider, URL ও নোট → Save।
যেমন ChatGPT-এর URL: `https://chatgpt.com/`

Muse-এর সঠিক URL তোমার নিজের ব্যবহার করা সার্ভিস অনুযায়ী দেবে, কারণ “Muse” নামে একাধিক সার্ভিস থাকতে পারে।
