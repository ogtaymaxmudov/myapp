# IT BAKU

React və Vite ilə hazırlanmış kurs seçimi saytı. Kurslar və sillabuslar `src/courses.js`, slayderin məzmunu `src/slides.js`, slayder komponenti `src/Hero.jsx`, admin panel isə `src/Admin.jsx` içindədir.

## İşə salmaq

Node.js 22.13 və ya daha yeni versiyası tələb olunur. Layihə qovluğunda:

1. `npm install` — paketləri quraşdırın.
2. Bir terminalda `node server.js` — SQLite API serverini başladın.
3. Başqa terminalda `npm run dev` — saytı başladın və göstərilən ünvana daxil olun.

Admin panelin ünvanı `http://127.0.0.1:5173/#admin`-dir. API məlumatları layihə qovluğundakı `studio.sqlite` faylında saxlayır. Sayt müraciəti seçilmiş kurs, yaş və uyğun vaxtlarla WhatsApp-da hazırlayır; istifadəçi mesajı özü göndərir. Bu müraciətlər avtomatik olaraq SQLite bazasına və admin panelə yazılmır. Panel bazada əvvəldən mövcud olan müraciətləri göstərir. Sillabuslar yaş qrupları üçün ayrıca təsdiqlənmiş proqramlar deyil.

## Kompüterdə yayıma hazırlıq

1. Layihə qovluğunda `npm install`, sonra `npm run build` işlədin.
2. `npm start` ilə istehsal serverini başladın. Server yalnız `127.0.0.1:3001` ünvanında işləyir.
3. İlk başladılmada `.admin-password` faylı yaranır. Onu yalnız özünüz açıb şifrəni oxuyun; faylı paylaşmayın və yayımlamayın. Admin panel `http://127.0.0.1:3001/#admin` ünvanındadır. Şifrəni dəyişmək üçün serveri dayandırıb bu faylı güclü yeni şifrə ilə yeniləyin və serveri başladın.
4. Cloudflare-də domeninizi aktivləşdirin, Tunnel yaradın və Windows connector quraşdırma təlimatlarını izləyin. Public hostname-i `http://127.0.0.1:3001` ünvanına yönləndirin. Tunnel tokenini məxfi saxlayın.
5. Kompüter, server və tunnel işlək qalmalıdır; yuxu rejimi və şəbəkə kəsintisi saytı dayandırır.

Adminə şifrəli giriş tətbiq edilib. Şifrə faylına və SQLite bazasına Windows istifadəçi hesabınızın fayl icazələri ilə çıxışı məhdudlaşdırın, müntəzəm ehtiyat nüsxə saxlayın. İctimai yayımdan əvvəl sistemin və Cloudflare konfiqurasiyasının ayrıca təhlükəsizlik yoxlaması tövsiyə olunur.

Kod yoxlaması üçün `npm run lint`, istehsal yığılması üçün `npm run build` işlədin.

## Netlify ilə statik sayt

`netlify.toml` Netlify üçün build əmrini, `dist` qovluğunu və statik sayt rejimini müəyyən edir. GitHub repository-sini Netlify-a bağladıqda kurs seçimi və WhatsApp keçidi işləyir. Netlify-da yerli Node/SQLite serveri işləmədiyinə görə bu rejimdə admin panel deaktivdir. `.admin-password`, `studio.sqlite`, `node_modules` və `dist` Git-ə daxil edilməməlidir.
