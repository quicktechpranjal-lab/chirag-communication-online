# Chirag Communication Online

मोबाइल एक्सेसरीज़ शॉप + Android रिपेयर पूछताछ + सुरक्षित एडमिन पैनल वेबसाइट (React + Vite + Supabase Free + Netlify Free)।

- मालिक: Mr. Krishna Kumar Pathak
- पता: Pinauni, in front of Durga Khad Bhandar, Uttar Pradesh, India.
- WhatsApp: +91 9927500435 — https://wa.me/919927500435

## भागों की स्थिति
- Part 1 (पूरा): प्रोजेक्ट ढाँचा, डिज़ाइन, हेडर/फ़ुटर, मोबाइल मेनू, हिंदी/English, WhatsApp बटन, सभी पेजों के रास्ते। `docs/PART-1-HINDI.md`
- Part 2 (पूरा): शॉप, खोज, कैटेगरी, प्रोडक्ट विवरण, ब्रांड/मॉडल फ़िल्टर, कार्ट, ऑर्डर पूछताछ, Android रिपेयर फ़ॉर्म। `docs/PART-2-HINDI.md`
- Part 3 (पूरा): एडमिन पैनल + Supabase डेटाबेस, लॉगिन, सुरक्षा (RLS), फ़ोटो, बैकअप। `docs/PART-3-HINDI.md`
- **Supabase जोड़ने की आसान गाइड: `docs/SUPABASE-SETUP-HINDI.md`**

## मुख्य फ़ाइलें
- `supabase/01_schema.sql`, `supabase/02_make_admin.sql` — डेटाबेस और एडमिन सेटअप
- `.env.example` — केवल नमूना (placeholder)। असली मान Netlify Environment variables में डालें। **service_role key कभी नहीं।**
- `src/pages/admin/` — एडमिन पैनल, `src/lib/adminApi.js` — एडमिन डेटा काम, `src/context/AuthContext.jsx` — लॉगिन

## कमांड (कंप्यूटर/Netlify के लिए)
- `npm install` → `npm run dev` (लोकल) → `npm run build` (dist फ़ोल्डर)
- Supabase के बिना वेबसाइट "डेमो मोड" में चलती है (डेमो प्रोडक्ट साफ़ लेबल के साथ, कोई कीमत/स्टॉक नहीं)।
